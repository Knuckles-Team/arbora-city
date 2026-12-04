// spec: CITY-PLANET-R015.6
//! Compares the scalar evaluator of `planet-engine` with reference vectors of FastNoise2 1.1.1.
//!
//! ```text
//! fn2-reference verify planet-engine/graphs/graphs.json
//! fn2-reference verify-coverage planet-engine/tools/fn2-reference/fixtures/coverage
//! ```
//!
//! `verify` checks every graph of the registry against the vectors in `reference/` beside it and
//! writes `build/planet/graphs-verify.json`. A graph passes when the largest absolute error is at
//! most 1e-4 of the range of the reference output. A failing graph refuses `NOISE_GRAPH_MISMATCH`
//! with its id and error, and the exit status is 1.

use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

use arbora_planet::graph::decode::decode;
use arbora_planet::graph::eval::sample;
use arbora_planet::graph::manifest;
use arbora_planet::graph::model::NodeGraph;
use serde_json::json;

/// A tolerance of the error relative to the range of the reference output.
const TOLERANCE: f64 = 1e-4;
/// The seeds of a registry graph.
const REGISTRY_SEEDS: [i32; 3] = [0, 42, 1337];

struct Vector {
    nx: usize,
    ny: usize,
    nz: usize,
    values: Vec<f32>,
}

struct Report {
    id: String,
    samples: usize,
    max_abs_error: f64,
    range: f64,
    output_sha256: String,
}

fn read_vector(path: &Path, seed: i32) -> Result<Vector, String> {
    let bytes = fs::read(path).map_err(|error| format!("{}: {error}", path.display()))?;
    if bytes.len() < 20 || &bytes[0..4] != b"FN2V" {
        return Err(format!("{}: not a reference vector", path.display()));
    }
    let word =
        |at: usize| u32::from_le_bytes([bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]]);
    let (nx, ny, nz) = (word(4) as usize, word(8) as usize, word(12) as usize);
    if word(16) as i32 != seed {
        return Err(format!(
            "{}: the vector is for another seed",
            path.display()
        ));
    }
    let count = nx * ny * nz;
    if bytes.len() != 20 + count * 4 {
        return Err(format!(
            "{}: the vector has the wrong length",
            path.display()
        ));
    }
    let values = (0..count)
        .map(|index| f32::from_bits(word(20 + index * 4)))
        .collect();
    Ok(Vector { nx, ny, nz, values })
}

/// Compares one raw graph (frequency 1, amplitude 1, no seed offset) with its vectors.
fn compare(id: &str, graph: &NodeGraph<'_>, vectors: &[(i32, PathBuf)]) -> Result<Report, String> {
    let mut max_abs_error = 0.0f64;
    let mut low = f64::INFINITY;
    let mut high = f64::NEG_INFINITY;
    let mut samples = 0;
    let mut output = Vec::new();
    for (seed, path) in vectors {
        let vector = read_vector(path, *seed)?;
        let (step_x, step_y, step_z) = (
            16.0f32 / vector.nx as f32,
            16.0f32 / vector.ny as f32,
            5.0f32,
        );
        let mut index = 0;
        for z in 0..vector.nz {
            for y in 0..vector.ny {
                for x in 0..vector.nx {
                    let point = [
                        x as f32 * step_x + -8.0,
                        y as f32 * step_y + -8.0,
                        z as f32 * step_z + -8.0,
                    ];
                    let ours = sample(graph, *seed, point);
                    let reference = vector.values[index];
                    max_abs_error = max_abs_error.max(f64::from((ours - reference).abs()));
                    low = low.min(f64::from(reference));
                    high = high.max(f64::from(reference));
                    output.extend_from_slice(&ours.to_le_bytes());
                    index += 1;
                }
            }
        }
        samples += vector.values.len();
    }
    Ok(Report {
        id: id.to_string(),
        samples,
        max_abs_error,
        range: high - low,
        output_sha256: manifest::sha256_hex(&output),
    })
}

fn raw(mut graph: NodeGraph<'static>) -> NodeGraph<'static> {
    graph.frequency = 1.0;
    graph.amplitude_m = 1.0;
    graph.seed_offset = 0;
    graph
}

fn passes(report: &Report) -> bool {
    report.max_abs_error <= TOLERANCE * report.range.max(f64::MIN_POSITIVE)
}

fn write_report(name: &str, reports: &[Report]) -> Result<(), String> {
    let entries: Vec<_> = reports
        .iter()
        .map(|report| {
            json!({
                "id": report.id,
                "samples": report.samples,
                "maxAbsError": report.max_abs_error,
                "outputSha256": report.output_sha256,
            })
        })
        .collect();
    let directory = Path::new("build/planet");
    fs::create_dir_all(directory).map_err(|error| error.to_string())?;
    let text = serde_json::to_string_pretty(&entries).map_err(|error| error.to_string())?;
    fs::write(directory.join(name), text + "\n").map_err(|error| error.to_string())
}

fn finish(name: &str, reports: Vec<Report>) -> Result<(), String> {
    write_report(name, &reports)?;
    let mut failure = None;
    for report in &reports {
        println!(
            "{:<28} samples {:>6}  max abs error {:.3e}  range {:.3e}  {}",
            report.id,
            report.samples,
            report.max_abs_error,
            report.range,
            if passes(report) { "ok" } else { "MISMATCH" }
        );
        if !passes(report) && failure.is_none() {
            failure = Some(format!(
                "NOISE_GRAPH_MISMATCH {}",
                json!({ "id": report.id, "maxAbsError": report.max_abs_error })
            ));
        }
    }
    failure.map_or(Ok(()), Err)
}

fn verify(registry_path: &Path) -> Result<(), String> {
    let directory = registry_path.parent().unwrap_or(Path::new("."));
    let (_, loaded) = manifest::load(directory)?;
    let mut reports = Vec::new();
    for graph in loaded {
        let vectors: Vec<(i32, PathBuf)> = REGISTRY_SEEDS
            .iter()
            .map(|seed| {
                (
                    *seed,
                    directory
                        .join("reference")
                        .join(format!("{}.seed{seed}.f32", graph.entry.id)),
                )
            })
            .collect();
        reports.push(compare(&graph.entry.id, &raw(graph.graph), &vectors)?);
    }
    finish("graphs-verify.json", reports)
}

fn verify_coverage(directory: &Path) -> Result<(), String> {
    let mut files: Vec<PathBuf> = fs::read_dir(directory)
        .map_err(|error| format!("{}: {error}", directory.display()))?
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| path.extension().is_some_and(|extension| extension == "fn2"))
        .collect();
    files.sort();
    let mut reports = Vec::new();
    for file in files {
        let id = file
            .file_stem()
            .and_then(|stem| stem.to_str())
            .unwrap_or_default()
            .to_string();
        let encoded =
            fs::read_to_string(&file).map_err(|error| format!("{}: {error}", file.display()))?;
        let graph = decode(&encoded).map_err(|error| format!("{error} (graph {id})"))?;
        let vectors: Vec<(i32, PathBuf)> = [0, 42]
            .iter()
            .map(|seed| (*seed, directory.join(format!("{id}.seed{seed}.f32"))))
            .collect();
        reports.push(compare(&id, &graph, &vectors)?);
    }
    finish("graphs-coverage.json", reports)
}

fn main() -> ExitCode {
    let arguments: Vec<String> = env::args().skip(1).collect();
    let result = match arguments.as_slice() {
        [command, path] if command == "verify" => verify(Path::new(path)),
        [command, path] if command == "verify-coverage" => verify_coverage(Path::new(path)),
        _ => Err(
            "usage: fn2-reference verify <graphs.json> | verify-coverage <directory>".to_string(),
        ),
    };
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(message) => {
            eprintln!("{message}");
            ExitCode::FAILURE
        }
    }
}
