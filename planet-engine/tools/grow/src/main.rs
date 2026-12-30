// spec: CITY-KIT-R026.2
//! The command line of the grow engine for the kit build: one material
//! recipe in, its grown maps out.
//!
//! ```text
//! kit-grow <recipe.json> <out-dir> [sizePx]
//! ```
//!
//! One thread owns one material: the growth runs on its own thread and is
//! ended after 60 s, refusing `MATERIAL_GROW_TIMEOUT` -- the same refusal
//! the engine gives a recipe that never ends. The grown maps are written
//! as `grown.bin` (height, albedo, normal, roughness, occlusion -- the one
//! byte layout the gate hashes) beside a `manifest.json` with the digest.

use std::env;
use std::fs;
use std::process::ExitCode;
use std::sync::mpsc;
use std::thread;
use std::time::Duration;

use arbora_planet::grow::{
    BarkValues, Generator, GrowRecipe, GroundValues, MasonryValues, RockValues, Values, grow,
    map_bytes,
};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

/// The growth is ended after 60 s.
const END_AFTER: Duration = Duration::from_secs(60);

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.len() < 2 {
        eprintln!("usage: kit-grow <recipe.json> <out-dir> [sizePx]");
        return ExitCode::from(2);
    }
    let recipe_path = &args[0];
    let out_dir = &args[1];
    let size_px: u32 = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(1024);

    let text = match fs::read_to_string(recipe_path) {
        Ok(t) => t,
        Err(e) => {
            eprintln!("MATERIAL_RECIPE_INVALID: {recipe_path}: {e}");
            return ExitCode::from(1);
        }
    };
    let recipe: GrowRecipe = match parse_recipe(&text) {
        Ok(r) => r,
        Err(e) => {
            eprintln!("MATERIAL_RECIPE_INVALID: {recipe_path}: {e}");
            return ExitCode::from(1);
        }
    };

    // One thread owns one material, ended after 60 s.
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        let result = grow(&recipe, size_px);
        let _ = tx.send(result);
    });
    let maps = match rx.recv_timeout(END_AFTER) {
        Ok(Ok(maps)) => maps,
        Ok(Err(_)) | Err(_) => {
            // The engine refuses a recipe that never ends, and the thread
            // is ended after 60 s: both refuse MATERIAL_GROW_TIMEOUT.
            eprintln!("MATERIAL_GROW_TIMEOUT: {recipe_path}");
            return ExitCode::from(1);
        }
    };

    if let Err(e) = fs::create_dir_all(out_dir) {
        eprintln!("cannot write {out_dir}: {e}");
        return ExitCode::from(1);
    }
    let bytes = map_bytes(&maps);
    let mut hasher = Sha256::new();
    hasher.update(&bytes);
    let digest: String = hasher.finalize().iter().map(|b| format!("{b:02x}")).collect();
    if let Err(e) = fs::write(std::path::Path::new(out_dir).join("grown.bin"), &bytes) {
        eprintln!("cannot write {out_dir}/grown.bin: {e}");
        return ExitCode::from(1);
    }
    let manifest = json!({
        "generator": format!("{:?}", recipe.generator),
        "seed": recipe.seed,
        "sizeM": recipe.size_m,
        "sizePx": maps.size_px,
        "bytes": bytes.len(),
        "sha256": digest,
    });
    let manifest_text = serde_json::to_string_pretty(&manifest).unwrap() + "\n";
    if let Err(e) = fs::write(std::path::Path::new(out_dir).join("manifest.json"), manifest_text) {
        eprintln!("cannot write {out_dir}/manifest.json: {e}");
        return ExitCode::from(1);
    }
    println!("{digest}");
    ExitCode::SUCCESS
}

/// The committed recipe format of CITY-KIT-R026.1: generator, seed,
/// sizeM and the closed values of the generator, colours as #rrggbb.
fn parse_recipe(text: &str) -> Result<GrowRecipe, String> {
    let v: Value = serde_json::from_str(text).map_err(|e| e.to_string())?;
    let generator = match v["generator"].as_str() {
        Some("rock") => Generator::Rock,
        Some("bark") => Generator::Bark,
        Some("ground") => Generator::Ground,
        Some("masonry") => Generator::Masonry,
        other => return Err(format!("unknown generator {other:?}")),
    };
    let seed = v["seed"].as_u64().ok_or("seed is a number")? as u32;
    let size_m = v["sizeM"].as_f64().ok_or("sizeM is a number")? as f32;
    let values = &v["values"];
    let color = |key: &str| -> Result<[u8; 3], String> {
        let s = values[key]
            .as_str()
            .ok_or_else(|| format!("{key} is a #rrggbb colour"))?;
        let s = s
            .strip_prefix('#')
            .ok_or_else(|| format!("{key} is a #rrggbb colour"))?;
        if s.len() != 6 {
            return Err(format!("{key} is a #rrggbb colour"));
        }
        let n =
            u32::from_str_radix(s, 16).map_err(|_| format!("{key} is a #rrggbb colour"))?;
        Ok([(n >> 16) as u8, ((n >> 8) & 0xFF) as u8, (n & 0xFF) as u8])
    };
    let num = |key: &str| -> Result<f32, String> {
        values[key]
            .as_f64()
            .map(|n| n as f32)
            .ok_or_else(|| format!("{key} is a number"))
    };
    let recipe = match generator {
        Generator::Rock => GrowRecipe {
            generator,
            seed,
            size_m,
            values: Values::Rock(RockValues {
                base_color: color("baseColor")?,
                joint_color: color("jointColor")?,
                stain_color: color("stainColor")?,
                joint_direction_deg: num("jointDirectionDeg")?,
                joint_spacing_m: num("jointSpacingM")?,
                joint_spread_deg: num("jointSpreadDeg")?,
                weathering: num("weathering")?,
            }),
        },
        Generator::Bark => GrowRecipe {
            generator,
            seed,
            size_m,
            values: Values::Bark(BarkValues {
                bark_color: color("barkColor")?,
                crack_color: color("crackColor")?,
                girth_m: num("girthM")?,
                crack_share: num("crackShare")?,
                smooth_species: values["smoothSpecies"]
                    .as_u64()
                    .ok_or("smoothSpecies is 0 or 1")? as u8,
            }),
        },
        Generator::Ground => GrowRecipe {
            generator,
            seed,
            size_m,
            values: Values::Ground(GroundValues {
                bed_color: color("bedColor")?,
                piece_color: color("pieceColor")?,
                grain_size_m: num("grainSizeM")?,
                cover_share: num("coverShare")?,
                rot_share: num("rotShare")?,
            }),
        },
        Generator::Masonry => GrowRecipe {
            generator,
            seed,
            size_m,
            values: Values::Masonry(MasonryValues {
                stone_color: color("stoneColor")?,
                joint_color: color("jointColor")?,
                filling_color: color("fillingColor")?,
                course_width_m: num("courseWidthM")?,
                course_height_m: num("courseHeightM")?,
                width_spread: num("widthSpread")?,
                stone_share: num("stoneShare")?,
                wear: num("wear")?,
            }),
        },
    };
    Ok(recipe)
}
