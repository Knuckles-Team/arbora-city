// spec: CITY-PLANET-R015.2
//! Decodes the encoded node tree of FastNoise2 1.1.1 into a [`NodeGraph`].
//!
//! The format is the one the node editor copies: a base64 text (with `@` and a count standing for a run of
//! `A`) of a byte stream. A node is its metadata index, then the members that differ from their
//! defaults (a one-byte tag, then a four-byte value), then its source nodes, then its hybrid
//! inputs, then an end mark. A node that appeared before is written as `0xFF` and the index of the
//! earlier node, counted in the order nodes ended.

use std::borrow::Cow;

use super::model::{
    GraphError, Hybrid, MAX_DEPTH, MAX_DERIVED, MAX_HYBRIDS, MAX_NODES, MAX_SOURCES, MAX_VARS,
    Node, NodeGraph, NodeKind, Params,
};
use super::registry::{NodeSpec, VarType, name_of, supported};

/// Index of the range minimum in `Params::derived` for coherent noise and cellular nodes.
pub const RANGE_MIN: usize = 0;
/// Index of the range scale (maximum minus minimum).
pub const RANGE_SCALE: usize = 1;
/// Index of the frequency, the reciprocal of the feature scale.
pub const FREQUENCY: usize = 2;
/// First index of the rotation members of `DomainRotate`: yaw, pitch and roll as cosine and sine.
pub const ROTATE_TRIG: usize = 0;
/// First index of the nine matrix entries of `DomainRotate`.
pub const ROTATE_MATRIX: usize = 6;
/// Index of the reciprocal of the step count of `Terrace`.
pub const STEP_RECIPROCAL: usize = 0;
/// Index of `1 + 1 / smoothness` of `Terrace`.
pub const SMOOTH_RECIPROCAL: usize = 1;

const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

fn malformed(text: &str) -> GraphError {
    GraphError::Malformed(text.to_string())
}

fn sextet(byte: u8) -> Option<u32> {
    if byte == b'=' {
        return Some(0);
    }
    TABLE
        .iter()
        .position(|&entry| entry == byte)
        .map(|index| index as u32)
}

/// Decodes the base64 text of the tool, including its `@` run-length form.
fn base64(input: &str) -> Result<Vec<u8>, GraphError> {
    let bytes = input.trim().as_bytes();
    let mut expanded: Vec<u8> = Vec::with_capacity(bytes.len());
    let mut raw = 0;
    while raw < bytes.len() {
        if bytes[raw] == b'@' {
            let count = bytes
                .get(raw + 1)
                .and_then(|&byte| TABLE.iter().position(|&entry| entry == byte))
                .ok_or_else(|| malformed("run length of a repeated A is missing"))?;
            expanded.extend(std::iter::repeat_n(b'A', count + 3));
            raw += 2;
        } else {
            expanded.push(bytes[raw]);
            raw += 1;
        }
    }
    if expanded.is_empty() || !expanded.len().is_multiple_of(4) {
        return Err(malformed(
            "the text is empty or not a whole number of base64 groups",
        ));
    }
    let mut out_len = expanded.len() / 4 * 3;
    if expanded.last() == Some(&b'=') {
        out_len -= 1;
        if expanded[expanded.len() - 2] == b'=' {
            out_len -= 1;
        }
    }
    let mut out = Vec::with_capacity(out_len);
    for group in expanded.chunks(4) {
        let mut triple = 0u32;
        for &byte in group {
            let value =
                sextet(byte).ok_or_else(|| malformed("the text has a character outside base64"))?;
            triple = (triple << 6) | value;
        }
        for shift in [16, 8, 0] {
            if out.len() < out_len {
                out.push(((triple >> shift) & 0xff) as u8);
            }
        }
    }
    Ok(out)
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Member {
    Variable,
    Lookup,
    HybridLookup,
    HybridVariable,
    End,
}

struct Reader {
    bytes: Vec<u8>,
    position: usize,
    pending_ends: u32,
}

impl Reader {
    fn take(&mut self, count: usize) -> Result<&[u8], GraphError> {
        if self.pending_ends > 0 {
            return Err(malformed(
                "a value follows an end mark that closes more nodes",
            ));
        }
        let end = self.position + count;
        let slice = self
            .bytes
            .get(self.position..end)
            .ok_or_else(|| malformed("the tree ends in the middle of a node"))?;
        self.position = end;
        Ok(slice)
    }

    fn byte(&mut self) -> Result<u8, GraphError> {
        Ok(self.take(1)?[0])
    }

    fn word(&mut self) -> Result<u16, GraphError> {
        let bytes = self.take(2)?;
        Ok(u16::from_le_bytes([bytes[0], bytes[1]]))
    }

    fn value(&mut self) -> Result<u32, GraphError> {
        let bytes = self.take(4)?;
        Ok(u32::from_le_bytes([bytes[0], bytes[1], bytes[2], bytes[3]]))
    }

    fn member(&mut self) -> Result<(Member, usize), GraphError> {
        if self.pending_ends > 0 {
            self.pending_ends -= 1;
            return Ok((Member::End, 0));
        }
        let byte = *self
            .bytes
            .get(self.position)
            .ok_or_else(|| malformed("the tree ends in the middle of a node"))?;
        self.position += 1;
        let index = usize::from(byte >> 3);
        match byte & 7 {
            0 => Ok((Member::Variable, index)),
            1 => Ok((Member::Lookup, index)),
            2 => Ok((Member::HybridLookup, index)),
            3 => Ok((Member::HybridVariable, index)),
            4 => {
                self.pending_ends = index as u32;
                Ok((Member::End, index))
            }
            _ => Err(malformed("a member tag is not one of the five kinds")),
        }
    }
}

struct Decoder {
    reader: Reader,
    nodes: Vec<Node>,
    depths: Vec<usize>,
    ended: Vec<usize>,
}

fn is_range_node(kind: NodeKind) -> bool {
    matches!(
        kind,
        NodeKind::Simplex
            | NodeKind::SuperSimplex
            | NodeKind::Perlin
            | NodeKind::Value
            | NodeKind::CellularValue
            | NodeKind::CellularDistance
    )
}

fn is_fractal(kind: NodeKind) -> bool {
    matches!(
        kind,
        NodeKind::FractalFBm
            | NodeKind::FractalRidged
            | NodeKind::DomainWarpFractalProgressive
            | NodeKind::DomainWarpFractalIndependent
    )
}

fn initial_derived(kind: NodeKind) -> [f32; MAX_DERIVED] {
    let mut derived = [0.0; MAX_DERIVED];
    if is_range_node(kind) {
        derived[RANGE_MIN] = -1.0;
        derived[RANGE_SCALE] = 2.0;
        derived[FREQUENCY] = 1.0 / 100.0;
    }
    match kind {
        NodeKind::DomainWarpGradient => derived[FREQUENCY] = 1.0 / 100.0,
        NodeKind::DomainRotate => {
            derived[ROTATE_TRIG] = 1.0;
            derived[ROTATE_TRIG + 2] = 1.0;
            derived[ROTATE_TRIG + 4] = 1.0;
            derived[ROTATE_MATRIX] = 1.0;
            derived[ROTATE_MATRIX + 4] = 1.0;
            derived[ROTATE_MATRIX + 8] = 1.0;
        }
        NodeKind::Terrace => derived[STEP_RECIPROCAL] = 1.0,
        _ => {}
    }
    derived
}

fn rotate(derived: &mut [f32; MAX_DERIVED], axis: usize, angle: f32) {
    derived[ROTATE_TRIG + axis * 2] = angle.cos();
    derived[ROTATE_TRIG + axis * 2 + 1] = angle.sin();
    let [yaw_cos, yaw_sin, pitch_cos, pitch_sin, roll_cos, roll_sin] = [
        derived[ROTATE_TRIG],
        derived[ROTATE_TRIG + 1],
        derived[ROTATE_TRIG + 2],
        derived[ROTATE_TRIG + 3],
        derived[ROTATE_TRIG + 4],
        derived[ROTATE_TRIG + 5],
    ];
    let matrix = [
        yaw_cos * pitch_cos,
        yaw_cos * pitch_sin * roll_sin - yaw_sin * roll_cos,
        yaw_cos * pitch_sin * roll_cos + yaw_sin * roll_sin,
        yaw_sin * pitch_cos,
        yaw_sin * pitch_sin * roll_sin + yaw_cos * roll_cos,
        yaw_sin * pitch_sin * roll_cos - yaw_cos * roll_sin,
        -pitch_sin,
        pitch_cos * roll_sin,
        pitch_cos * roll_cos,
    ];
    derived[ROTATE_MATRIX..ROTATE_MATRIX + 9].copy_from_slice(&matrix);
}

/// Sets one member variable the way the tool's setter does.
fn set_variable(
    kind: NodeKind,
    spec: &NodeSpec,
    params: &mut Params,
    index: usize,
    bits: u32,
) -> Result<(), GraphError> {
    let Some(var) = spec.vars.get(index) else {
        // The tool skips a member the version does not know.
        return Ok(());
    };
    let mut bits = bits;
    match var.ty {
        VarType::Enum(max) if bits > max => {
            return Err(malformed(&format!(
                "{} has an option that does not exist",
                spec.name
            )));
        }
        VarType::Float if !f32::from_bits(bits).is_finite() => {
            return Err(malformed(&format!(
                "{} has a member that is not a finite number",
                spec.name
            )));
        }
        _ => {}
    }
    if is_fractal(kind) && index == 0 {
        let octaves = bits as i32;
        if octaves > 16 {
            return Err(GraphError::Limit(format!(
                "{} has {octaves} octaves, at most 16",
                spec.name
            )));
        }
        if octaves < 1 {
            return Err(malformed(&format!(
                "{} has fewer than one octave",
                spec.name
            )));
        }
    }
    let cellular_index = match kind {
        NodeKind::CellularValue => index == 5,
        NodeKind::CellularDistance => index == 5 || index == 6,
        _ => false,
    };
    if cellular_index {
        bits = (bits as i32).clamp(0, 3) as u32;
    }
    params.vars[index] = bits;
    let value = f32::from_bits(bits);
    if is_range_node(kind) {
        match index {
            0 => params.derived[FREQUENCY] = 1.0 / value,
            2 => {
                params.derived[RANGE_SCALE] += params.derived[RANGE_MIN] - value;
                params.derived[RANGE_MIN] = value;
            }
            3 => params.derived[RANGE_SCALE] = value - params.derived[RANGE_MIN],
            _ => {}
        }
    }
    match kind {
        NodeKind::DomainWarpGradient if index == 0 => params.derived[FREQUENCY] = 1.0 / value,
        NodeKind::DomainRotate => rotate(&mut params.derived, index, value),
        NodeKind::Terrace if index == 0 => params.derived[STEP_RECIPROCAL] = 1.0 / value,
        _ => {}
    }
    Ok(())
}

impl Decoder {
    fn push(&mut self, node: Node, depth: usize) -> Result<usize, GraphError> {
        if self.nodes.len() >= MAX_NODES {
            return Err(GraphError::Limit(format!(
                "the graph has more than {MAX_NODES} nodes"
            )));
        }
        if depth > MAX_DEPTH {
            return Err(GraphError::Limit(format!(
                "the graph is deeper than {MAX_DEPTH} nodes"
            )));
        }
        self.nodes.push(node);
        self.depths.push(depth);
        Ok(self.nodes.len() - 1)
    }

    fn node(&mut self, nesting: usize) -> Result<usize, GraphError> {
        if nesting > MAX_DEPTH {
            return Err(GraphError::Limit(format!(
                "the graph is deeper than {MAX_DEPTH} nodes"
            )));
        }
        let id = self.reader.byte()?;
        if id == u8::MAX {
            let reference = usize::from(self.reader.word()?);
            return self
                .ended
                .get(reference)
                .copied()
                .ok_or_else(|| malformed("a reference points at a node that has not ended"));
        }
        let Some(spec) = supported(id) else {
            return match name_of(id) {
                Some(name) => Err(GraphError::Unsupported(name.to_string())),
                None => Err(malformed(&format!(
                    "metadata index {id} does not exist in 1.1.1"
                ))),
            };
        };
        let kind = spec.kind;
        let mut params = Params {
            vars: [0; MAX_VARS],
            sources: [0; MAX_SOURCES],
            hybrids: [Hybrid::Const(0.0); MAX_HYBRIDS],
            derived: initial_derived(kind),
        };
        for (slot, var) in params.vars.iter_mut().zip(spec.vars) {
            *slot = var.default;
        }
        for (slot, default) in params.hybrids.iter_mut().zip(spec.hybrids) {
            *slot = Hybrid::Const(*default);
        }
        let mut depth = 1;
        let child_depth = |decoder: &Decoder, child: usize| decoder.depths[child] + 1;

        let (mut member, mut index) = self.reader.member()?;
        while member == Member::Variable {
            let bits = self.reader.value()?;
            set_variable(kind, spec, &mut params, index, bits)?;
            (member, index) = self.reader.member()?;
        }
        if member == Member::Lookup {
            let count = index;
            for slot in 0..count {
                let child = self.node(nesting + 1)?;
                if slot < spec.sources {
                    if kind_needs_warp(kind)
                        && self.nodes[child].kind != NodeKind::DomainWarpGradient
                    {
                        return Err(malformed(&format!(
                            "{} needs a DomainWarpGradient source",
                            spec.name
                        )));
                    }
                    params.sources[slot] = child as u16;
                    depth = depth.max(child_depth(self, child));
                }
            }
            for slot in count..spec.sources {
                let constant = Node {
                    kind: NodeKind::Constant,
                    params: Params {
                        vars: {
                            let mut vars = [0; MAX_VARS];
                            vars[0] = 1.0f32.to_bits();
                            vars
                        },
                        sources: [0; MAX_SOURCES],
                        hybrids: [Hybrid::Const(0.0); MAX_HYBRIDS],
                        derived: [0.0; MAX_DERIVED],
                    },
                };
                let child = self.push(constant, 1)?;
                params.sources[slot] = child as u16;
                depth = depth.max(2);
            }
            (member, index) = self.reader.member()?;
        } else if spec.sources > 0 {
            return Err(malformed(&format!("{} has no source list", spec.name)));
        }
        while member != Member::End {
            match member {
                Member::HybridLookup => {
                    let child = self.node(nesting + 1)?;
                    if index < spec.hybrids.len() {
                        params.hybrids[index] = Hybrid::Node(child as u16);
                        depth = depth.max(child_depth(self, child));
                    }
                }
                Member::HybridVariable => {
                    let value = f32::from_bits(self.reader.value()?);
                    if !value.is_finite() {
                        return Err(malformed(&format!(
                            "{} has a hybrid that is not a finite number",
                            spec.name
                        )));
                    }
                    if index < spec.hybrids.len()
                        && !matches!(params.hybrids[index], Hybrid::Node(_))
                    {
                        params.hybrids[index] = Hybrid::Const(value);
                        if kind == NodeKind::Terrace && value != 0.0 {
                            params.derived[SMOOTH_RECIPROCAL] = 1.0 + 1.0 / value;
                        }
                    }
                }
                _ => {
                    return Err(malformed(
                        "a variable or source tag follows the source list",
                    ));
                }
            }
            (member, index) = self.reader.member()?;
        }
        let id = self.push(Node { kind, params }, depth)?;
        self.ended.push(id);
        Ok(id)
    }
}

fn kind_needs_warp(kind: NodeKind) -> bool {
    matches!(
        kind,
        NodeKind::DomainWarpFractalProgressive | NodeKind::DomainWarpFractalIndependent
    )
}

/// Decodes the encoded node tree of 1.1.1 into a graph with frequency 1, amplitude 1 and no seed
/// offset. The caller sets the registry values.
pub fn decode(encoded: &str) -> Result<NodeGraph<'static>, GraphError> {
    let bytes = base64(encoded)?;
    let mut decoder = Decoder {
        reader: Reader {
            bytes,
            position: 0,
            pending_ends: 0,
        },
        nodes: Vec::new(),
        depths: Vec::new(),
        ended: Vec::new(),
    };
    let root = decoder.node(0)?;
    if decoder.reader.pending_ends != 0 || decoder.reader.position != decoder.reader.bytes.len() {
        return Err(malformed("bytes follow the end of the root node"));
    }
    if root + 1 != decoder.nodes.len() {
        return Err(malformed("the root is not the last node"));
    }
    Ok(NodeGraph {
        nodes: Cow::Owned(decoder.nodes),
        root,
        frequency: 1.0,
        amplitude_m: 1.0,
        seed_offset: 0,
    })
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::*;
    use crate::graph::manifest;
    use crate::graph::testing::{
        Hybrid as TestHybrid, Tree, adds, constant, encode, leaf, with_nodes,
    };

    fn graphs_directory() -> std::path::PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("graphs")
    }

    // spec: CITY-PLANET-R015.2
    #[test]
    fn decodes_every_committed_graph_and_refuses_bad_input() {
        let (registry, loaded) =
            manifest::load(&graphs_directory()).expect("the committed registry loads");
        assert_eq!(loaded.len(), 4, "one graph per role");
        for graph in &loaded {
            assert!(
                !graph.graph.nodes.is_empty(),
                "{} decodes to nodes",
                graph.entry.id
            );
            assert_eq!(graph.graph.root + 1, graph.graph.nodes.len());
            assert!(
                registry
                    .graphs
                    .iter()
                    .any(|entry| entry.id == graph.entry.id)
            );
        }

        // The example of the library documentation: FractalFBm over Simplex.
        let documented = decode("DQkGDA==").expect("the documented tree decodes");
        assert_eq!(documented.nodes.len(), 2);
        assert_eq!(documented.nodes[0].kind, NodeKind::Simplex);
        assert_eq!(documented.nodes[1].kind, NodeKind::FractalFBm);

        let truncated = &encode(&adds(2))[..8];
        let error = decode(truncated).expect_err("a truncated tree is refused");
        assert_eq!(error.code(), "NOISE_GRAPH_MALFORMED");
        assert_eq!(
            decode("").expect_err("empty").code(),
            "NOISE_GRAPH_MALFORMED"
        );
        assert_eq!(
            decode("DQkG!A==").expect_err("bad character").code(),
            "NOISE_GRAPH_MALFORMED"
        );

        // 2^9 - 1 = 511 nodes, nested 9 deep: past the 256 node limit but within the depth limit.
        let oversized =
            decode(&encode(&adds(8))).expect_err("a tree of more than 256 nodes is refused");
        assert_eq!(oversized.code(), "NOISE_GRAPH_LIMIT");
        let node_count = |depth| decode(&encode(&adds(depth))).map(|graph| graph.nodes.len());
        assert_eq!(node_count(6), Ok(127));
        assert_eq!(node_count(0), Ok(1));
        assert_eq!(
            decode(&encode(&with_nodes(256))).map(|graph| graph.nodes.len()),
            Ok(256)
        );
        let three_hundred =
            decode(&encode(&with_nodes(300))).expect_err("a tree of 300 nodes is refused");
        assert_eq!(three_hundred.code(), "NOISE_GRAPH_LIMIT");
    }

    // spec: CITY-PLANET-R015.2
    #[test]
    fn names_the_node_that_is_not_supported() {
        let error =
            decode(&encode(&leaf(2))).expect_err("Checkerboard is outside the supported list");
        assert_eq!(error, GraphError::Unsupported("Checkerboard".to_string()));
        assert_eq!(error.to_string(), "NOISE_GRAPH_UNSUPPORTED Checkerboard");
        let unknown = decode(&encode(&leaf(200))).expect_err("an index past the list");
        assert_eq!(unknown.code(), "NOISE_GRAPH_MALFORMED");
    }

    // spec: CITY-PLANET-R015.2
    #[test]
    fn reads_floats_enums_hybrids_and_references() {
        // Add(Constant 0.25, hybrid Constant 0.5) with the shared constant referenced again.
        let tree = Tree::Node {
            id: 21,
            vars: Vec::new(),
            sources: Some(vec![constant(0.25)]),
            hybrids: vec![(0, TestHybrid::Node(Tree::Reference(0)))],
        };
        let graph = decode(&encode(&tree)).expect("a tree with a reference decodes");
        assert_eq!(graph.nodes.len(), 2, "the reference reuses the node");
        assert_eq!(graph.nodes[1].params.sources[0], 0);
        assert_eq!(graph.nodes[1].params.hybrids[0], Hybrid::Node(0));

        let constant_hybrid = Tree::Node {
            id: 21,
            vars: Vec::new(),
            sources: Some(vec![constant(1.0)]),
            hybrids: vec![(0, TestHybrid::Value(2.5))],
        };
        let graph = decode(&encode(&constant_hybrid)).expect("a hybrid constant decodes");
        assert_eq!(graph.nodes[1].params.hybrids[0], Hybrid::Const(2.5));

        let bad_enum = Tree::Node {
            id: 40,
            vars: vec![(0, 9)],
            sources: Some(vec![constant(0.0), constant(1.0)]),
            hybrids: Vec::new(),
        };
        assert_eq!(
            decode(&encode(&bad_enum))
                .expect_err("enum past its last value")
                .code(),
            "NOISE_GRAPH_MALFORMED"
        );

        let many_octaves = Tree::Node {
            id: 13,
            vars: vec![(0, 40)],
            sources: Some(vec![constant(0.0)]),
            hybrids: Vec::new(),
        };
        assert_eq!(
            decode(&encode(&many_octaves))
                .expect_err("40 octaves")
                .code(),
            "NOISE_GRAPH_LIMIT"
        );
    }

    // spec: CITY-PLANET-R015.2
    #[test]
    fn registry_table_matches_the_metadata_of_the_pinned_library() {
        use crate::graph::registry::{METADATA_NAMES, SUPPORTED, name_of, supported};
        let table = std::fs::read_to_string(
            Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("tools/fn2-reference/fixtures/metadata-1.1.1.txt"),
        )
        .expect("the metadata fixture is committed");
        // Parse the dump: node lines are `<index> <name>`, member lines are indented.
        let mut nodes: Vec<(usize, String, Vec<String>)> = Vec::new();
        for line in table.lines() {
            if let Some(member) = line.strip_prefix("  ") {
                nodes
                    .last_mut()
                    .expect("a member follows its node")
                    .2
                    .push(member.to_string());
            } else {
                let (index, name) = line.split_once(' ').expect("index and name");
                nodes.push((
                    index.parse().expect("an index"),
                    name.to_string(),
                    Vec::new(),
                ));
            }
        }
        assert_eq!(nodes.len(), METADATA_NAMES.len());
        for (index, name, _) in &nodes {
            assert_eq!(
                name_of(*index as u8),
                Some(name.as_str()),
                "name of {index}"
            );
        }
        for (index, spec) in &SUPPORTED {
            let (_, name, members) = &nodes[usize::from(*index)];
            assert_eq!(spec.name, name);
            assert_eq!(supported(*index).map(|entry| entry.kind), Some(spec.kind));
            let count = |prefix: &str| {
                members
                    .iter()
                    .filter(|member| member.starts_with(prefix))
                    .count()
            };
            assert_eq!(spec.vars.len(), count("var "), "variables of {name}");
            assert_eq!(spec.sources, count("src "), "sources of {name}");
            assert_eq!(spec.hybrids.len(), count("hyb "), "hybrids of {name}");
            let defaults = |prefix: &str| -> Vec<String> {
                members
                    .iter()
                    .filter(|member| member.starts_with(prefix))
                    .map(|member| member.rsplit(' ').next().unwrap_or("").to_string())
                    .collect()
            };
            for (hybrid, text) in spec.hybrids.iter().zip(defaults("hyb ")) {
                let expected: f32 = text.parse().expect("a number");
                assert_eq!(
                    hybrid.to_bits(),
                    expected.to_bits(),
                    "hybrid default of {name}"
                );
            }
            let variables: Vec<&String> = members
                .iter()
                .filter(|member| member.starts_with("var "))
                .collect();
            for (var, text) in spec.vars.iter().zip(variables) {
                let fields: Vec<&str> = text.split(' ').collect();
                // `var <index> <name words...> <type> <default>`; enums end with the options list.
                let kind = fields
                    .iter()
                    .position(|field| ["float", "int", "enum"].contains(field))
                    .expect("a type");
                match (fields[kind], var.ty) {
                    ("float", crate::graph::registry::VarType::Float) => {
                        let expected: f32 = fields[kind + 1].parse().expect("a float");
                        assert_eq!(var.default, expected.to_bits(), "float default of {name}");
                    }
                    ("int", crate::graph::registry::VarType::Int) => {
                        assert_eq!(
                            var.default as i32,
                            fields[kind + 1].parse::<i32>().expect("an int")
                        );
                    }
                    ("enum", crate::graph::registry::VarType::Enum(max)) => {
                        assert_eq!(
                            var.default,
                            fields[kind + 1].parse::<u32>().expect("an enum value")
                        );
                        let options = text
                            .split_once('[')
                            .map_or(0, |(_, list)| list.split(',').count());
                        assert_eq!(max as usize, options - 1, "enum options of {name}");
                    }
                    other => panic!("type of a variable of {name} differs: {other:?}"),
                }
            }
        }
    }
}
