// spec: CITY-KIT-R026.2
//! One growth engine of our own serves the build and the browser:
//! `grow(recipe, sizePx)` returns height, albedo, normal, roughness and
//! occlusion for one material recipe, over tileable fields in metres. The
//! arithmetic is addition, multiplication, division and square root only,
//! with our own polynomials for the rest, and every random number comes
//! from the seed and the place, so a native build and the WebAssembly
//! build give equal bytes. One thread owns one material: no spawning, no
//! wall-clock dependence, a bounded relaxation that refuses a recipe that
//! never ends with `MATERIAL_GROW_TIMEOUT`.

pub mod bark;
pub mod field;
pub mod ground;
pub mod masonry;
pub mod rock;

use field::{mean, relax_pass};

/// The surface a recipe grows. The names follow the closed recipe value
/// table of CITY-KIT-R026.1.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Generator {
    Rock,
    Bark,
    Ground,
    Masonry,
}

/// The closed values of one generator, the same names the recipe table of
/// CITY-KIT-R026.1 closes.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Values {
    Rock(RockValues),
    Bark(BarkValues),
    Ground(GroundValues),
    Masonry(MasonryValues),
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct RockValues {
    pub base_color: [u8; 3],
    pub joint_color: [u8; 3],
    pub stain_color: [u8; 3],
    pub joint_direction_deg: f32,
    pub joint_spacing_m: f32,
    pub joint_spread_deg: f32,
    pub weathering: f32,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct BarkValues {
    pub bark_color: [u8; 3],
    pub crack_color: [u8; 3],
    pub girth_m: f32,
    pub crack_share: f32,
    pub smooth_species: u8,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct GroundValues {
    pub bed_color: [u8; 3],
    pub piece_color: [u8; 3],
    pub grain_size_m: f32,
    pub cover_share: f32,
    pub rot_share: f32,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct MasonryValues {
    pub stone_color: [u8; 3],
    pub joint_color: [u8; 3],
    pub filling_color: [u8; 3],
    pub course_width_m: f32,
    pub course_height_m: f32,
    pub width_spread: f32,
    /// The share of the bond's area the stones hold: at 1 they stand at
    /// their full width, below 1 they narrow and the joints widen, and
    /// at 0 there are no stones and the bond is asphalt.
    pub stone_share: f32,
    pub wear: f32,
}

/// One material recipe: its generator, its seed, the real size it covers
/// and its closed values.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct GrowRecipe {
    pub generator: Generator,
    pub seed: u32,
    pub size_m: f32,
    pub values: Values,
}

/// The grown maps: one per texel of a `size_px` by `size_px` surface.
pub struct GrowMaps {
    pub size_px: u32,
    /// Height above the surface datum, in metres.
    pub height: Vec<f32>,
    /// Albedo, three bytes per texel, sRGB.
    pub albedo: Vec<u8>,
    /// Tangent-space normal, three bytes per texel.
    pub normal: Vec<u8>,
    pub roughness: Vec<f32>,
    pub occlusion: Vec<f32>,
}

/// What growth refuses. `MATERIAL_GROW_TIMEOUT`: the recipe never ends, so
/// the engine refuses it rather than run forever.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GrowError {
    MaterialGrowTimeout,
}

/// The relaxation budget: a bounded number of passes, a pure function of
/// nothing but the engine's own patience. A recipe that never ends reaches
/// the cap and is refused.
const MAX_PASSES: usize = 1024;
/// The wetness has settled below this mean.
const SETTLED: f32 = 0.0001;

/// The canonical rock recipe of the kit, the committed
/// `kit/materials/rock-face.recipe.json`.
pub fn rock_face_recipe() -> GrowRecipe {
    GrowRecipe {
        generator: Generator::Rock,
        seed: 20_261_229,
        size_m: 2.0,
        values: Values::Rock(RockValues {
            base_color: [0x8a, 0x80, 0x78],
            joint_color: [0x5c, 0x55, 0x4e],
            stain_color: [0x6e, 0x67, 0x5d],
            joint_direction_deg: 35.0,
            joint_spacing_m: 1.4,
            joint_spread_deg: 22.0,
            weathering: 0.55,
        }),
    }
}

/// Grow one material: the layer stack where every texel knows its piece,
/// its age and its wetness, and the five maps that stack paints.
pub fn grow(recipe: &GrowRecipe, size_px: u32) -> Result<GrowMaps, GrowError> {
    let n = size_px as usize;
    let period = recipe.size_m;

    // The layer stack: per texel its piece (0 base, 1 joint, 2 stain), its
    // age and its wetness.
    let mut piece = vec![0u8; n * n];
    let mut age = vec![0.0f32; n * n];
    let mut wet = vec![0.0f32; n * n];
    let mut height = vec![0.0f32; n * n];

    // The evaporation rate: the generator's own drying value. A recipe with
    // no evaporation never ends -- nothing dries, the wetness never
    // settles -- and is refused.
    let evaporation = match recipe.values {
        Values::Rock(v) => v.weathering,
        Values::Bark(v) => v.crack_share,
        Values::Ground(v) => v.rot_share,
        Values::Masonry(v) => v.wear,
    };

    // spec: CITY-KIT-R026.3
    // The rock surface, grown by its own model when the recipe names rock.
    let rock = match recipe.values {
        Values::Rock(v) => Some(rock::grow(&v, recipe.seed, size_px, period, v.weathering)),
        _ => None,
    };

    // spec: CITY-KIT-R026.4
    // The bark surface, grown by its own model when the recipe names bark.
    let bark = match recipe.values {
        Values::Bark(v) => Some(bark::grow(&v, recipe.seed, size_px, period)),
        _ => None,
    };

    // spec: CITY-KIT-R026.5
    // The ground surface, grown by its own model when the recipe names
    // ground.
    let ground = match recipe.values {
        Values::Ground(v) => Some(ground::grow(&v, recipe.seed, size_px, period)),
        _ => None,
    };

    // spec: CITY-KIT-R026.6
    // The masonry surface, grown by its own model when the recipe names
    // masonry.
    let masonry = match recipe.values {
        Values::Masonry(v) => Some(masonry::grow(&v, recipe.seed, size_px, period)),
        _ => None,
    };

    // The surface fields, in metres, tileable at the recipe's size.
    for y in 0..n {
        for x in 0..n {
            let i = y * n + x;
            match recipe.values {
                // spec: CITY-KIT-R026.3
                Values::Rock(_) => {
                    // The rock surface, grown by its own model: the joint
                    // families cut the face, the younger end at the older,
                    // the blocks tilt and fracture, the edges age, the
                    // joints collect grains and the stains run down. The
                    // layer stack takes its piece, age and wetness from it,
                    // and the height is the surface as it formed.
                    let rs = rock.as_ref().expect("the rock surface");
                    piece[i] = if rs.joint[i] > 0.55 {
                        1
                    } else if rs.stain[i] > 0.45 {
                        2
                    } else {
                        0
                    };
                    age[i] = rs.age[i];
                    wet[i] = rs.wetness[i];
                    let block = 1.0 - rs.joint[i];
                    height[i] = -0.035 * rs.joint[i]
                        + 0.003 * rs.grain[i]
                        + 0.002 * block * (rs.fracture_roughness[i] - 0.6);
                }
                // spec: CITY-KIT-R026.4
                Values::Bark(_) => {
                    // The bark surface, grown by its own model: the strain
                    // of the growing girth opens cracks along the trunk,
                    // the open cracks relieve their neighbours, old plates
                    // lift and flake. The layer stack takes its piece, age
                    // and wetness from it.
                    let bs = bark.as_ref().expect("the bark surface");
                    piece[i] = if bs.crack[i] > 0.55 {
                        1
                    } else if bs.flake[i] > 0.4 {
                        2
                    } else {
                        0
                    };
                    age[i] = bs.plate_age[i];
                    wet[i] = bs.crack[i];
                    height[i] = -0.025 * bs.crack[i]
                        + 0.02 * bs.lift[i]
                        - 0.004 * bs.flake[i]
                        + 0.0015 * bs.plate_age[i];
                }
                // spec: CITY-KIT-R026.5
                Values::Ground(_) => {
                    // The ground surface, grown by its own model: the bed
                    // with its grain size spread, the pieces resting on
                    // what lies there, the grass patches and the water in
                    // the low places. The layer stack takes its piece, age
                    // and wetness from it.
                    let gs = ground.as_ref().expect("the ground surface");
                    let id = gs.piece_id[i];
                    piece[i] = if id >= 0 {
                        1
                    } else if gs.grass[i] > 0.25 {
                        2
                    } else {
                        0
                    };
                    age[i] = if id >= 0 {
                        gs.pieces[id as usize].age
                    } else {
                        gs.water[i] * 0.3
                    };
                    wet[i] = gs.water[i];
                    height[i] = gs.height[i];
                }
                // spec: CITY-KIT-R026.6
                Values::Masonry(v) => {
                    // The masonry surface, grown by its own model: the
                    // bond of whole courses, the stones with their own
                    // tilt, crown, chips and tone, the joints that wear
                    // out first and the asphalt when the recipe holds
                    // no stones. The layer stack takes its piece, age
                    // and wetness from it, and the height is the
                    // surface as it formed.
                    let ms = masonry.as_ref().expect("the masonry surface");
                    let id = ms.stone_id[i];
                    piece[i] = if id >= 0 {
                        0
                    } else if ms.aggregate[i] > 0.45 {
                        2
                    } else {
                        1
                    };
                    age[i] = if id >= 0 { v.wear * 0.6 } else { v.wear };
                    wet[i] = if id >= 0 {
                        0.05
                    } else {
                        0.6 * (1.0 - 0.5 * v.wear)
                    };
                    height[i] = ms.height[i];
                }
            }
        }
    }

    // The relaxation: wetness diffuses and evaporates. A recipe that never
    // ends -- nothing dries -- never settles and is refused.
    if !relax(&mut wet, n, evaporation) {
        return Err(GrowError::MaterialGrowTimeout);
    }

    // The five maps the stack paints.
    let mut albedo = vec![0u8; n * n * 3];
    let mut roughness = vec![0.0f32; n * n];
    let mut occlusion = vec![0.0f32; n * n];
    for i in 0..n * n {
        let (base, mid, stain) = match recipe.values {
            Values::Rock(v) => (v.base_color, v.joint_color, v.stain_color),
            Values::Bark(v) => (v.bark_color, v.crack_color, v.bark_color),
            Values::Ground(v) => (v.bed_color, v.piece_color, v.bed_color),
            Values::Masonry(v) => (v.stone_color, v.joint_color, v.filling_color),
        };
        let c = match piece[i] {
            1 => mid,
            // spec: CITY-KIT-R026.5
            // Grass tints toward the piece colour.
            2 => match recipe.values {
                Values::Ground(_) => mid,
                _ => stain,
            },
            _ => base,
        };
        // Age stains the surface toward the stain colour; wetness and the
        // depth in the joint darken it.
        // spec: CITY-KIT-R026.3
        let a = age[i] * 0.5;
        let shade = match recipe.values {
            Values::Rock(_) => 0.25 * wet[i] + 0.2 * rock.as_ref().expect("the rock surface").joint[i],
            _ => 0.25 * wet[i],
        };
        // spec: CITY-KIT-R026.5
        // The shade of the piece: an older piece is darker, on the ground
        // only.
        let piece_shade = match recipe.values {
            Values::Ground(_) => {
                let gs = ground.as_ref().expect("the ground surface");
                let id = gs.piece_id[i];
                if id >= 0 {
                    gs.pieces[id as usize].shade
                } else {
                    1.0
                }
            }
            // spec: CITY-KIT-R026.6
            // The tone of the stone: every stone keeps its own.
            Values::Masonry(_) => {
                let ms = masonry.as_ref().expect("the masonry surface");
                let id = ms.stone_id[i];
                if id >= 0 {
                    ms.stones[id as usize].tone
                } else {
                    1.0
                }
            }
            _ => 1.0,
        };
        for k in 0..3 {
            let dried = c[k] as f32 + (stain[k] as f32 - c[k] as f32) * a;
            let wetted = dried * (1.0 - shade) * piece_shade;
            albedo[i * 3 + k] = wetted.round().clamp(0.0, 255.0) as u8;
        }
        let rough = match recipe.values {
            // spec: CITY-KIT-R026.3
            Values::Rock(_) => {
                // The fracture surface: the power law of the block faces,
                // the joint faces rougher.
                let rs = rock.as_ref().expect("the rock surface");
                rs.fracture_roughness[i] * (1.0 - rs.joint[i]) + 0.9 * rs.joint[i]
            }
            Values::Bark(v) => {
                // spec: CITY-KIT-R026.4
                // The crack faces are rougher than the plates, and the
                // plates keep the species' own smoothness.
                let bs = bark.as_ref().expect("the bark surface");
                let plate = if v.smooth_species == 1 { 0.5 } else { 0.65 };
                plate + 0.45 * bs.crack[i]
            }
            // spec: CITY-KIT-R026.5
            Values::Ground(_) => {
                // The bed is rough, the pieces a little smoother and the
                // grass the smoothest.
                let gs = ground.as_ref().expect("the ground surface");
                if gs.piece_id[i] >= 0 {
                    0.9
                } else if gs.grass[i] > 0.25 {
                    0.8
                } else {
                    0.95
                }
            }
            // spec: CITY-KIT-R026.6
            Values::Masonry(_) => {
                // The stone is worn smooth by use, the joint and the
                // bared aggregate rougher.
                let ms = masonry.as_ref().expect("the masonry surface");
                if ms.stone_id[i] >= 0 {
                    0.7
                } else if ms.aggregate[i] > 0.45 {
                    0.9
                } else {
                    0.85
                }
            }
        };
        roughness[i] = (rough - 0.3 * wet[i] - 0.05 * age[i]).clamp(0.05, 1.0);
        // Occlusion from the cavity around the texel.
        let mut surround = 0.0f32;
        let cy = i / n;
        let cx = i % n;
        for dy in -1..=1 {
            for dx in -1..=1 {
                let yy = (cy as i64 + dy).rem_euclid(n as i64) as usize;
                let xx = (cx as i64 + dx).rem_euclid(n as i64) as usize;
                surround += height[yy * n + xx];
            }
        }
        surround /= 9.0;
        occlusion[i] = (1.0 - 6.0 * (surround - height[i]).max(0.0)).clamp(0.0, 1.0);
    }

    // The normal map: central differences of the height over the wrapped
    // surface, encoded to bytes.
    let mut normal = vec![0u8; n * n * 3];
    let texel = period / size_px as f32;
    for y in 0..n {
        for x in 0..n {
            let i = y * n + x;
            let xl = if x == 0 { n - 1 } else { x - 1 };
            let xr = if x == n - 1 { 0 } else { x + 1 };
            let yu = if y == 0 { n - 1 } else { y - 1 };
            let yd = if y == n - 1 { 0 } else { y + 1 };
            let dzdx = (height[y * n + xr] - height[y * n + xl]) / (2.0 * texel);
            let dzdy = (height[yd * n + x] - height[yu * n + x]) / (2.0 * texel);
            let len = (dzdx * dzdx + dzdy * dzdy + 1.0).sqrt();
            normal[i * 3] = ((-dzdx / len * 0.5 + 0.5) * 255.0).round().clamp(0.0, 255.0) as u8;
            normal[i * 3 + 1] = ((-dzdy / len * 0.5 + 0.5) * 255.0).round().clamp(0.0, 255.0) as u8;
            normal[i * 3 + 2] = ((1.0 / len * 0.5 + 0.5) * 255.0).round().clamp(0.0, 255.0) as u8;
        }
    }

    Ok(GrowMaps {
        size_px,
        height,
        albedo,
        normal,
        roughness,
        occlusion,
    })
}

/// Relax the wetness until it settles: bounded passes, a pure function of
/// the field and the evaporation rate. False when the recipe never ends.
fn relax(wet: &mut [f32], n: usize, evaporation: f32) -> bool {
    if evaporation <= 0.0 {
        return false;
    }
    for pass in 0..MAX_PASSES {
        relax_pass(wet, n, evaporation);
        if pass % 8 == 7 && mean(wet) < SETTLED {
            return true;
        }
    }
    false
}

/// The grown maps as one byte buffer: height (f32 LE), albedo, normal,
/// roughness (f32 LE), occlusion (f32 LE). The one layout the native and
/// the WebAssembly builds hash.
pub fn map_bytes(maps: &GrowMaps) -> Vec<u8> {
    let n = maps.size_px as usize;
    let mut bytes = Vec::with_capacity(n * n * 18);
    for &v in &maps.height {
        bytes.extend_from_slice(&v.to_le_bytes());
    }
    bytes.extend_from_slice(&maps.albedo);
    bytes.extend_from_slice(&maps.normal);
    for &v in &maps.roughness {
        bytes.extend_from_slice(&v.to_le_bytes());
    }
    for &v in &maps.occlusion {
        bytes.extend_from_slice(&v.to_le_bytes());
    }
    bytes
}

/// The C ABI the Node harness grows through: the canonical rock recipe at
/// `size_px`, the maps written to `out` (18 bytes per texel). Zero on
/// success, negative on `MATERIAL_GROW_TIMEOUT`.
///
/// spec: CITY-KIT-R026.2
#[unsafe(no_mangle)]
pub extern "C" fn grow_canonical_rock(seed: u32, size_px: u32, out: *mut u8) -> i32 {
    let mut recipe = rock_face_recipe();
    recipe.seed = seed;
    match grow(&recipe, size_px) {
        Ok(maps) => {
            let bytes = map_bytes(&maps);
            unsafe {
                std::ptr::copy_nonoverlapping(bytes.as_ptr(), out, bytes.len());
            }
            0
        }
        Err(_) => -1,
    }
}

// spec: CITY-KIT-R026.2
#[cfg(test)]
mod tests {
    use super::*;
    use sha2::{Digest, Sha256};

    /// The golden digest of the canonical rock recipe at 256 px, produced
    /// from the WebAssembly build of this crate under Node. The native run
    /// must equal it: both builds give equal bytes.
    // spec: CITY-KIT-R026.3
    // Re-pinned when the rock model grew its own file and the bytes
    // changed; the direction is still wasm to native.
    const GOLDEN_ROCK_256: &str =
        "5e7903302a32a241824a6f8244a0c6387d319348e3256662d7f4bb42b3aa0017";

    fn digest(bytes: &[u8]) -> String {
        let mut hasher = Sha256::new();
        hasher.update(bytes);
        hasher.finalize().iter().map(|b| format!("{b:02x}")).collect()
    }

    /// Every field tiles: the seam is bit-identical, the field at zero
    /// equals the field at the period, on both axes.
    fn assert_tiles(period: f32) {
        let cells = 7i64;
        for k in 0..=8 {
            let t = k as f32 / 8.0 * period;
            assert_eq!(
                field::gradient_noise(9, 0.0, t, period, cells, cells),
                field::gradient_noise(9, period, t, period, cells, cells),
                "gradient noise tiles on the x seam at {t}"
            );
            assert_eq!(
                field::gradient_noise(9, t, 0.0, period, cells, cells),
                field::gradient_noise(9, t, period, period, cells, cells),
                "gradient noise tiles on the y seam at {t}"
            );
            assert_eq!(
                field::cell_noise(9, 0.0, t, period, cells),
                field::cell_noise(9, period, t, period, cells),
                "cell noise tiles on the x seam at {t}"
            );
            assert_eq!(
                field::cell_noise(9, t, 0.0, period, cells),
                field::cell_noise(9, t, period, period, cells),
                "cell noise tiles on the y seam at {t}"
            );
            assert_eq!(
                field::ridge(9, 0.0, t, period, cells, cells, 0.3),
                field::ridge(9, period, t, period, cells, cells, 0.3),
                "the ridge tiles on the x seam at {t}"
            );
        }
    }

    #[test]
    fn native_and_wasm_bytes_agree_and_tile() {
        let recipe = rock_face_recipe();

        // Both builds give equal bytes: the golden digest below came from
        // the WebAssembly build of this crate under Node, and the native
        // run must equal it.
        let maps = grow(&recipe, 256).expect("the canonical recipe grows");
        let bytes = map_bytes(&maps);
        assert_eq!(bytes.len(), 256 * 256 * 18);
        assert_eq!(digest(&bytes), GOLDEN_ROCK_256, "native bytes equal the wasm golden");

        // Equal input gives equal bytes: a second native run repeats it.
        let again = grow(&recipe, 256).expect("the canonical recipe grows again");
        assert_eq!(digest(&map_bytes(&again)), GOLDEN_ROCK_256);

        // Two seeds differ.
        let mut other = recipe;
        other.seed += 1;
        let shifted = grow(&other, 256).expect("the shifted recipe grows");
        assert_ne!(digest(&map_bytes(&shifted)), GOLDEN_ROCK_256);

        // Each map tiles: the fields that feed it tile at the recipe's
        // size, bit-identically at the seam.
        assert_tiles(recipe.size_m);

        // A recipe that never ends refuses MATERIAL_GROW_TIMEOUT: with no
        // weathering nothing dries, the wetness never settles.
        let stuck = GrowRecipe {
            values: Values::Rock(RockValues {
                weathering: 0.0,
                ..rock_face_recipe_values()
            }),
            ..recipe
        };
        assert!(
            matches!(grow(&stuck, 64), Err(GrowError::MaterialGrowTimeout)),
            "a recipe that never ends refuses MATERIAL_GROW_TIMEOUT"
        );
    }

    fn rock_face_recipe_values() -> RockValues {
        match rock_face_recipe().values {
            Values::Rock(v) => v,
            _ => unreachable!(),
        }
    }
}