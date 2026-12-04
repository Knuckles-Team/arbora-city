// spec: CITY-PLANET-R015.1, CITY-PLANET-R015.4, CITY-PLANET-R015.5
//! Decodes every graph of `graphs/graphs.json` at compile time and embeds the decoded arenas.
//!
//! A graph that fails a check stops the build with a message that starts with the refusal code and
//! names the graph: `NOISE_GRAPH_DIGEST`, `NOISE_GRAPH_UNSUPPORTED`, `NOISE_GRAPH_LIMIT` or
//! `NOISE_GRAPH_MALFORMED`.

use std::env;
use std::fmt::Write as _;
use std::fs;
use std::path::PathBuf;
use std::process::exit;

#[path = "src/graph/shared.rs"]
mod graph;
#[path = "src/graph/manifest.rs"]
mod manifest;

use graph::model::{Hybrid, Node, NodeKind};

fn float(value: f32) -> String {
    format!("f32::from_bits({:#010x})", value.to_bits())
}

fn node_source(node: &Node) -> String {
    let params = &node.params;
    let vars: Vec<String> = params
        .vars
        .iter()
        .map(|bits| format!("{bits:#010x}"))
        .collect();
    let sources: Vec<String> = params.sources.iter().map(u16::to_string).collect();
    let hybrids: Vec<String> = params
        .hybrids
        .iter()
        .map(|hybrid| match hybrid {
            Hybrid::Const(value) => format!("Hybrid::Const({})", float(*value)),
            Hybrid::Node(index) => format!("Hybrid::Node({index})"),
        })
        .collect();
    let derived: Vec<String> = params.derived.iter().map(|value| float(*value)).collect();
    format!(
        "Node {{ kind: NodeKind::{kind:?}, params: Params {{ vars: [{vars}], sources: [{sources}], hybrids: [{hybrids}], derived: [{derived}] }} }}",
        kind = node.kind,
        vars = vars.join(", "),
        sources = sources.join(", "),
        hybrids = hybrids.join(", "),
        derived = derived.join(", "),
    )
}

fn main() {
    let manifest_dir =
        PathBuf::from(env::var("CARGO_MANIFEST_DIR").expect("cargo sets the manifest directory"));
    let graphs = manifest_dir.join("graphs");
    println!("cargo:rerun-if-changed=build.rs");
    println!("cargo:rerun-if-changed=graphs");
    println!("cargo:rerun-if-changed=src/graph");

    let (registry, loaded) = match manifest::load(&graphs) {
        Ok(result) => result,
        Err(message) => {
            eprintln!("{message}");
            exit(1);
        }
    };

    let mut source = String::new();
    let _ = writeln!(source, "/// The recipe version of `graphs/graphs.json`.");
    let _ = writeln!(
        source,
        "pub const RECIPE_VERSION: u32 = {};",
        registry.recipe_version
    );
    for graph in &loaded {
        let name = graph.entry.role.to_uppercase();
        let nodes: Vec<String> = graph.graph.nodes.iter().map(node_source).collect();
        let _ = writeln!(source, "static {name}_NODES: [Node; {}] = [", nodes.len());
        for node in &nodes {
            let _ = writeln!(source, "    {node},");
        }
        let _ = writeln!(source, "];");
        let _ = writeln!(
            source,
            "/// The `{}` graph `{}`.",
            graph.entry.role, graph.entry.id
        );
        let _ = writeln!(
            source,
            "pub static {name}: NodeGraph<'static> = NodeGraph::from_static(&{name}_NODES, {}, {}, {}, {});",
            graph.graph.root,
            float(graph.entry.frequency as f32),
            float(graph.entry.amplitude_m as f32),
            graph.entry.seed_offset
        );
    }
    let out = PathBuf::from(env::var("OUT_DIR").expect("cargo sets the output directory"))
        .join("graphs.rs");
    fs::write(out, source).expect("the generated graphs are written");
    let _ = NodeKind::Constant;
}
