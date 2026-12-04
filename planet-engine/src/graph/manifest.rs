// spec: CITY-PLANET-R015.1
//! Reads and checks `graphs/graphs.json`: one graph per role, each with a pinned file digest, and
//! one recipe digest over the whole registry.

use std::fs;
use std::path::Path;

use serde_json::Value;
use sha2::{Digest, Sha256};

use crate::graph::decode::decode;
use crate::graph::model::NodeGraph;

/// The roles a recipe names a graph for.
pub const ROLES: [&str; 4] = ["elevation", "detail", "cavern", "moisture"];
/// The tool version the encoded trees were written by.
pub const TOOL_VERSION: &str = "1.1.1";

/// One registry entry.
#[derive(Debug, Clone, PartialEq)]
pub struct Entry {
    pub id: String,
    pub file: String,
    pub sha256: String,
    pub role: String,
    pub frequency: f64,
    pub amplitude_m: f64,
    pub seed_offset: i32,
}

/// The registry file.
#[derive(Debug, Clone, PartialEq)]
pub struct Registry {
    pub recipe_version: u32,
    pub recipe_digest: String,
    pub graphs: Vec<Entry>,
}

/// A graph that passed every check, with its entry.
pub struct Loaded {
    pub entry: Entry,
    pub graph: NodeGraph<'static>,
}

fn text(value: &Value, key: &str) -> Result<String, String> {
    value
        .get(key)
        .and_then(Value::as_str)
        .map(str::to_string)
        .ok_or_else(|| format!("NOISE_GRAPH_MALFORMED the registry lacks the text member {key}"))
}

fn number(value: &Value, key: &str) -> Result<f64, String> {
    value
        .get(key)
        .and_then(Value::as_f64)
        .filter(|number| number.is_finite())
        .ok_or_else(|| format!("NOISE_GRAPH_MALFORMED the registry lacks the number member {key}"))
}

/// Parses the registry text.
pub fn parse(source: &str) -> Result<Registry, String> {
    let root: Value = serde_json::from_str(source)
        .map_err(|error| format!("NOISE_GRAPH_MALFORMED the registry is not JSON: {error}"))?;
    let recipe_version = root
        .get("recipeVersion")
        .and_then(Value::as_u64)
        .and_then(|version| u32::try_from(version).ok())
        .ok_or("NOISE_GRAPH_MALFORMED the registry lacks recipeVersion")?;
    let recipe_digest = text(&root, "recipeDigest")?;
    let entries = root
        .get("graphs")
        .and_then(Value::as_array)
        .ok_or("NOISE_GRAPH_MALFORMED the registry lacks graphs")?;
    let mut graphs = Vec::with_capacity(entries.len());
    for entry in entries {
        let id = text(entry, "id")?;
        if text(entry, "toolVersion")? != TOOL_VERSION {
            return Err(format!(
                "NOISE_GRAPH_MALFORMED toolVersion is not {TOOL_VERSION} (graph {id})"
            ));
        }
        graphs.push(Entry {
            file: text(entry, "file")?,
            sha256: text(entry, "sha256")?,
            role: text(entry, "role")?,
            frequency: number(entry, "frequency")?,
            amplitude_m: number(entry, "amplitudeM")?,
            seed_offset: i32::try_from(number(entry, "seedOffset")? as i64).map_err(|_| {
                format!("NOISE_GRAPH_MALFORMED seedOffset is out of range (graph {id})")
            })?,
            id,
        });
    }
    Ok(Registry {
        recipe_version,
        recipe_digest,
        graphs,
    })
}

/// SHA-256 of a byte string, as lowercase hex.
pub fn sha256_hex(bytes: &[u8]) -> String {
    Sha256::digest(bytes)
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

/// The digest of the registry values: the lines `id|file|sha256|role|frequency|amplitudeM|seedOffset`.
pub fn recipe_digest(graphs: &[Entry]) -> String {
    let mut lines = String::new();
    for entry in graphs {
        lines.push_str(&format!(
            "{}|{}|{}|{}|{}|{}|{}\n",
            entry.id,
            entry.file,
            entry.sha256,
            entry.role,
            entry.frequency,
            entry.amplitude_m,
            entry.seed_offset
        ));
    }
    sha256_hex(lines.as_bytes())
}

/// Reads `graphs.json` in `directory`, checks every digest, decodes every graph and requires one
/// graph per role. The error text starts with the refusal code and names the graph.
pub fn load(directory: &Path) -> Result<(Registry, Vec<Loaded>), String> {
    let source = fs::read_to_string(directory.join("graphs.json"))
        .map_err(|error| format!("NOISE_GRAPH_MALFORMED graphs.json cannot be read: {error}"))?;
    let registry = parse(&source)?;
    let mut loaded = Vec::with_capacity(registry.graphs.len());
    for entry in &registry.graphs {
        let encoded = fs::read_to_string(directory.join(&entry.file)).map_err(|error| {
            format!(
                "NOISE_GRAPH_MALFORMED {} cannot be read: {error} (graph {})",
                entry.file, entry.id
            )
        })?;
        let digest = sha256_hex(encoded.as_bytes());
        if digest != entry.sha256 {
            return Err(format!(
                "NOISE_GRAPH_DIGEST the file digest {digest} differs from the registry (graph {})",
                entry.id
            ));
        }
        let mut graph =
            decode(&encoded).map_err(|error| format!("{error} (graph {})", entry.id))?;
        graph.frequency = entry.frequency as f32;
        graph.amplitude_m = entry.amplitude_m as f32;
        graph.seed_offset = entry.seed_offset;
        loaded.push(Loaded {
            entry: entry.clone(),
            graph,
        });
    }
    for role in ROLES {
        let count = registry
            .graphs
            .iter()
            .filter(|entry| entry.role == role)
            .count();
        if count != 1 {
            return Err(format!(
                "NOISE_GRAPH_MALFORMED the role {role} names {count} graphs, not one (graph registry)"
            ));
        }
    }
    if let Some(entry) = registry
        .graphs
        .iter()
        .find(|entry| !ROLES.contains(&entry.role.as_str()))
    {
        return Err(format!(
            "NOISE_GRAPH_MALFORMED the role {} does not exist (graph {})",
            entry.role, entry.id
        ));
    }
    let digest = recipe_digest(&registry.graphs);
    if digest != registry.recipe_digest {
        return Err(format!(
            "NOISE_GRAPH_DIGEST the recipe digest {digest} differs from the registry; raise recipeVersion and update recipeDigest (graph registry)"
        ));
    }
    Ok((registry, loaded))
}
