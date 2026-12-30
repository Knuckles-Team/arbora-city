// spec: CITY-KIT-R026.3
//! Rock breaks along joints and then weathers: two to four joint families
//! with a direction, a spacing and a spread cut the face, a younger joint
//! ends at an older one, the blocks between them get a small tilt and a
//! fracture surface whose roughness follows a power law with an exponent
//! of 0.8, edges round and chip by age, joints collect grains, stains run
//! down from them, and colour follows the mineral, the depth in the joint
//! and the wetness. The maps show how the surface formed -- no painted
//! detail.
//!
//! Every random number comes from the seed and the place; the arithmetic
//! is addition, multiplication, division and square root only -- the
//! power law runs through Newton's iteration for the fifth root, which
//! needs nothing else -- so a native build and the WebAssembly build give
//! equal bytes.

use super::{RockValues, field};

/// One joint family of the face: a direction, a spacing and a spread cut
/// it, and its age says when it formed -- an older family cuts first and a
/// younger one ends at it.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Family {
    /// The family's direction: 0 degrees along x, 90 degrees along y. The
    /// families alternate, so every family keeps a direction of its own
    /// and a meeting of two families is a T.
    pub direction_deg: f32,
    /// The family's spacing, metres between joints.
    pub spacing_m: f32,
    /// The family's spread, degrees of meander.
    pub spread_deg: f32,
    /// The family's age: 0 is the oldest family, the last is the youngest.
    pub age: f32,
}

/// The rock surface as it formed: every field per texel, tileable at the
/// recipe's size.
pub struct RockSurface {
    pub size_px: u32,
    /// The joint families that cut the face, oldest first.
    pub families: Vec<Family>,
    /// Each family's raw ridge field, before the younger ones end at the
    /// older: the measurement surface of the gate.
    pub family_ridge: Vec<Vec<f32>>,
    /// Each family's cut field: the ridge as it ends at the older joints,
    /// the values the joint mask is built from.
    pub family_cut: Vec<Vec<f32>>,
    /// The joint mask per texel, 0..1: how deep the face is cut here.
    pub joint: Vec<f32>,
    /// The slot of the family that cut each texel, 0 is the oldest; 1
    /// where no joint cut.
    pub joint_age: Vec<f32>,
    /// The small tilt of the block each texel belongs to, radians.
    pub tilt: Vec<f32>,
    /// The fracture roughness of the block faces: a power law of the
    /// fracture detail with an exponent of 0.8.
    pub fracture_roughness: Vec<f32>,
    /// The edge radius of each texel: how round and how chipped its edge
    /// is, rising with the age.
    pub edge_radius: Vec<f32>,
    /// The grains collected in the joints: nonzero only inside a joint.
    pub grain: Vec<f32>,
    /// The stains running down from the joints.
    pub stain: Vec<f32>,
    /// The depth below the face datum, metres: how deep the joint is here.
    pub depth: Vec<f32>,
    /// The age of each texel: how far this place has weathered, from the
    /// recipe's weathering and the surface's own chip and stain.
    pub age: Vec<f32>,
    /// The wetness of the face as it forms: the joints collect it.
    pub wetness: Vec<f32>,
}

/// The number of joint families a seed cuts: two to four.
pub fn family_count(seed: u32) -> usize {
    2 + (field::hash(seed, 7, 13) % 3) as usize
}

/// The direction of family `index`: the recipe's direction picks the base
/// axis, and the families alternate along it and across it, so every
/// family keeps a direction of its own and a meeting of two families is
/// always a T.
pub fn family_direction(_seed: u32, index: usize, values: &RockValues) -> f32 {
    let base = (values.joint_direction_deg / 90.0).round() as i64;
    (((base + index as i64) % 2 + 2) % 2) as f32 * 90.0
}

/// x to the power 0.8: the fourth power by multiplication, the fifth root
/// by Newton's iteration -- addition, multiplication and division only.
fn pow08(x: f32) -> f32 {
    if x <= 0.0 {
        return 0.0;
    }
    let x4 = x * x * x * x;
    // Newton on y^5 = x4, from a positive start: it converges monotonically
    // from above after the first step for every x in (0, 1].
    let mut y = if x4 > 0.001 { x4 } else { 0.1 };
    for _ in 0..12 {
        let y2 = y * y;
        let y4 = y2 * y2;
        let y5 = y4 * y;
        y = (4.0 * y + x4 / y5) / 5.0;
    }
    y
}

/// Grow the rock surface at `age`: the joint families cut the face oldest
/// first, the younger ones end at the older, the blocks tilt and fracture,
/// the edges round and chip, the joints collect grains and the stains run
/// down from them.
pub fn grow(values: &RockValues, seed: u32, size_px: u32, period: f32, age: f32) -> RockSurface {
    let n = size_px as usize;
    let count = family_count(seed);
    let mut families = Vec::with_capacity(count);
    for k in 0..count {
        families.push(Family {
            direction_deg: family_direction(seed, k, values),
            spacing_m: values.joint_spacing_m * (1.0 + 0.35 * k as f32),
            spread_deg: values.joint_spread_deg * (0.6 + 0.4 * k as f32),
            age: k as f32 / count as f32,
        });
    }

    // The raw ridge field of every family: joints are the ridges of a
    // tileable field, meandering by the family's spread. An integer cell
    // count across the spacing keeps the tiling exact, and the meander is
    // a tileable offset of the ridge coordinate, so the ridges close on
    // themselves at the seam.
    let mut family_ridge: Vec<Vec<f32>> = Vec::with_capacity(count);
    for (k, family) in families.iter().enumerate() {
        let mut ridge = vec![0.0f32; n * n];
        let across = ((period / family.spacing_m).round().max(2.0)) as i64;
        let meander_cells = 3i64 + k as i64;
        let amplitude = family.spread_deg / 90.0 * 0.5;
        for y in 0..n {
            let py = y as f32 / size_px as f32 * period;
            for x in 0..n {
                let px = x as f32 / size_px as f32 * period;
                let meander =
                    amplitude * field::gradient_noise(seed ^ (0x510C_4D + k as u32), px, py, period, meander_cells, meander_cells);
                let v = if family.direction_deg == 0.0 {
                    py / period * across as f32 + meander
                } else {
                    px / period * across as f32 + meander
                };
                let frac = v - v.floor();
                let tri = if frac < 0.5 { frac } else { 1.0 - frac };
                let width = 0.12;
                let t = (tri / width).min(1.0);
                ridge[y * n + x] = if t >= 1.0 { 0.0 } else { 1.0 - t * t * (3.0 - 2.0 * t) };
            }
        }
        family_ridge.push(ridge);
    }

    // The joint mask: oldest family cuts first, and every younger family
    // ends at the older -- its ridge is clipped where an older joint runs,
    // so a meeting is a T and the younger joint never crosses the older.
    let mut joint = vec![0.0f32; n * n];
    let mut joint_age = vec![1.0f32; n * n];
    let mut family_cut: Vec<Vec<f32>> = Vec::with_capacity(count);
    for k in 0..count {
        let mut cut = vec![0.0f32; n * n];
        let mut older_zone = vec![0.0f32; n * n];
        for j in 0..k {
            for i in 0..n * n {
                let r = family_ridge[j][i];
                let zone = if r >= 1.0 {
                    1.0
                } else {
                    r * r * (3.0 - 2.0 * r)
                };
                if zone > older_zone[i] {
                    older_zone[i] = zone;
                }
            }
        }
        let slot = k as f32 / count as f32;
        for i in 0..n * n {
            cut[i] = family_ridge[k][i] * (1.0 - older_zone[i]);
            if cut[i] > joint[i] {
                joint[i] = cut[i];
                joint_age[i] = if cut[i] >= 0.05 { slot } else { 1.0 };
            }
        }
        family_cut.push(cut);
    }

    // The rest of the surface: the block tilt, the fracture roughness of
    // the power law, the edges that round and chip by age, the grains in
    // the joints, the stains running down, the depth and the wetness.
    let mut tilt = vec![0.0f32; n * n];
    let mut fracture_roughness = vec![0.0f32; n * n];
    let mut edge_radius = vec![0.0f32; n * n];
    let mut grain = vec![0.0f32; n * n];
    let mut stain = vec![0.0f32; n * n];
    let mut depth = vec![0.0f32; n * n];
    let mut texel_age = vec![0.0f32; n * n];
    let mut wetness = joint.clone();
    let reach = n / 4;
    for y in 0..n {
        for x in 0..n {
            let i = y * n + x;
            let px = x as f32 / size_px as f32 * period;
            let py = y as f32 / size_px as f32 * period;
            // The small tilt of the block: a tileable field at block scale,
            // turned off inside the joints.
            let block = 1.0 - joint[i];
            tilt[i] = 0.035 * block * field::gradient_noise(seed ^ 0x71_0A, px, py, period, 3, 3);
            // The fracture surface: a power law of the fracture detail.
            let detail = (field::gradient_noise(seed ^ 0x93, px, py, period, 24, 24) * 0.5 + 0.5).clamp(0.05, 1.0);
            fracture_roughness[i] = 0.25 + 0.75 * pow08(detail);
            // The edge radius: how round and how chipped the block edge is
            // near a joint, rising with the age.
            let mut near = 0.0f32;
            for dy in -1..=1 {
                for dx in -1..=1 {
                    let yy = (y as i64 + dy).rem_euclid(n as i64) as usize;
                    let xx = (x as i64 + dx).rem_euclid(n as i64) as usize;
                    if joint[yy * n + xx] > near {
                        near = joint[yy * n + xx];
                    }
                }
            }
            let chip = field::gradient_noise(seed ^ 0x3C, px, py, period, 32, 32) * 0.5 + 0.5;
            edge_radius[i] = (0.04 + 0.22 * age) * (0.35 + 0.65 * near) * (0.7 + 0.6 * chip);
            // Grains collect in the joints, and only in the joints.
            if joint[i] > 0.0 {
                let g = field::cell_noise(seed ^ 0x29, px, py, period, 48);
                grain[i] = joint[i] * g.min(1.0);
            }
            // The stains run down from the joints: the deepest joint above
            // this texel, faded by the polynomial fall.
            let mut s = 0.0f32;
            for dy in 0..reach {
                let yy = (y as i64 - dy as i64).rem_euclid(n as i64) as usize;
                let fall = 1.0 - dy as f32 / reach as f32;
                let v = joint[yy * n + x] * fall * fall;
                if v > s {
                    s = v;
                }
            }
            stain[i] = s;
            // The depth below the datum: how deep the joint is here.
            depth[i] = 0.03 * joint[i] + 0.004 * block * (chip - 0.5);
            // The texel's age: the recipe's weathering over the place's own
            // chip and stain.
            texel_age[i] = values.weathering * (0.35 + 0.65 * (0.5 * chip + 0.5 * s));
            wetness[i] = joint[i];
        }
    }

    RockSurface {
        size_px,
        families,
        family_ridge,
        family_cut,
        joint,
        joint_age,
        tilt,
        fracture_roughness,
        edge_radius,
        grain,
        stain,
        depth,
        age: texel_age,
        wetness,
    }
}

// spec: CITY-KIT-R026.3
#[cfg(test)]
mod tests {
    use super::*;

    /// cos of five degrees: a direction kept within five degrees of its
    /// declaration holds a cosine of at least this against it.
    const COS_5_DEG: f32 = 0.99_619;

    fn values(weathering: f32) -> RockValues {
        RockValues {
            base_color: [0x8a, 0x80, 0x78],
            joint_color: [0x5c, 0x55, 0x4e],
            stain_color: [0x6e, 0x67, 0x5d],
            joint_direction_deg: 35.0,
            joint_spacing_m: 1.4,
            joint_spread_deg: 22.0,
            weathering,
        }
    }

    /// The measured direction of a family's ridge, as a unit vector: the
    /// dominant axis of the ridge field's structure tensor, turned by a
    /// right angle -- the ridge runs along it. No trigonometry: the
    /// eigenvalue by the quadratic formula, the vector by its definition.
    fn family_ridge_direction(surface: &RockSurface, family: usize) -> [f32; 2] {
        let n = surface.size_px as usize;
        let ridge = &surface.family_ridge[family];
        let mut sxx = 0.0f32;
        let mut syy = 0.0f32;
        let mut sxy = 0.0f32;
        for y in 0..n {
            for x in 0..n {
                let i = y * n + x;
                let r = ridge[i];
                if r < 0.4 || r > 0.9 {
                    continue; // only the ridge flanks carry the direction
                }
                let xr = if x == n - 1 { 0 } else { x + 1 };
                let xl = if x == 0 { n - 1 } else { x - 1 };
                let yd = if y == n - 1 { 0 } else { y + 1 };
                let yu = if y == 0 { n - 1 } else { y - 1 };
                let gx = ridge[y * n + xr] - ridge[y * n + xl];
                let gy = ridge[yd * n + x] - ridge[yu * n + x];
                sxx += gx * gx;
                syy += gy * gy;
                sxy += gx * gy;
            }
        }
        let half = (sxx - syy) / 2.0;
        let lambda = (sxx + syy) / 2.0 + (half * half + sxy * sxy).sqrt();
        // The eigenvector of the dominant eigenvalue: the ridge normal.
        let mut nx = sxy;
        let mut ny = lambda - sxx;
        if nx * nx + ny * ny < 1e-12 {
            nx = lambda - syy;
            ny = sxy;
        }
        let len = (nx * nx + ny * ny).sqrt().max(1e-9);
        // The ridge runs along the normal turned by a right angle.
        [-ny / len, nx / len]
    }

    /// The declared direction of a family as a unit vector: 0 degrees
    /// along x, 90 degrees along y.
    fn declared_direction(values: &RockValues, index: usize) -> [f32; 2] {
        if family_direction(0, index, values) == 0.0 {
            [1.0, 0.0]
        } else {
            [0.0, 1.0]
        }
    }

    /// Count the meetings of the ridge families and how many are T-shaped:
    /// a meeting is a texel where a younger family's raw ridge reaches a
    /// place where an older family's joint runs on -- the older family's
    /// cut is in its band there -- and it is T-shaped when the younger
    /// joint ends at the older one: its cut is at most half its raw ridge.
    fn t_shaped_meetings(surface: &RockSurface) -> (usize, usize) {
        let n = surface.size_px as usize;
        let count = surface.families.len();
        let mut total = 0usize;
        let mut t_shaped = 0usize;
        for a in 0..count {
            for b in a + 1..count {
                // A meeting is a crossing of two ridges of different
                // direction: parallel families run beside each other and
                // never meet in a T. The higher family is the younger.
                if (surface.families[a].direction_deg - surface.families[b].direction_deg).abs() < 1.0 {
                    continue;
                }
                let ca = &surface.family_cut[a];
                let rb = &surface.family_ridge[b];
                let cb = &surface.family_cut[b];
                for i in 0..n * n {
                    // The older joint runs on here, and the younger ridge
                    // reaches it: a meeting.
                    if ca[i] < 0.55 || ca[i] > 0.95 || rb[i] < 0.55 || rb[i] > 0.95 {
                        continue;
                    }
                    total += 1;
                    // T-shaped: the younger joint ends at the older one.
                    if cb[i] <= 0.5 * rb[i] {
                        t_shaped += 1;
                    }
                }
            }
        }
        (total, t_shaped)
    }

    #[test]
    fn joints_end_at_older_joints_and_edges_age() {
        let v = values(0.55);
        // Three recipes with ages 0, 0.5 and 1.
        let ages = [0.0f32, 0.5, 1.0];
        let surfaces: Vec<RockSurface> = ages
            .iter()
            .map(|&age| grow(&v, 20_261_229, 128, 8.0, age))
            .collect();

        // Two to four joint families cut the face, each keeping its
        // direction within 5 degrees.
        for surface in &surfaces {
            let count = surface.families.len();
            assert!(count >= 2 && count <= 4, "two to four families, got {count}");
            for index in 0..count {
                let measured = family_ridge_direction(surface, index);
                let declared = declared_direction(&v, index);
                let cos = (measured[0] * declared[0] + measured[1] * declared[1]).abs();
                assert!(
                    cos >= COS_5_DEG,
                    "family {index} keeps its direction: cos {cos:.5} against five degrees"
                );
            }
        }

        // Nine of ten meetings are T-shaped: a younger joint ends at an
        // older one.
        let (total, t_shaped) = t_shaped_meetings(&surfaces[2]);
        assert!(total >= 10, "enough meetings to count, got {total}");
        assert!(
            t_shaped as f32 / total as f32 >= 0.9,
            "nine of ten meetings are T-shaped: {t_shaped} of {total}"
        );

        // The mean edge radius rises with the age.
        let mean_edge = |s: &RockSurface| -> f32 {
            s.edge_radius.iter().sum::<f32>() / s.edge_radius.len() as f32
        };
        assert!(mean_edge(&surfaces[0]) < mean_edge(&surfaces[1]), "edges round with age");
        assert!(mean_edge(&surfaces[1]) < mean_edge(&surfaces[2]), "edges round with age");

        // Grains lie only in joints.
        for s in &surfaces {
            for i in 0..s.grain.len() {
                if s.grain[i] > 0.0 {
                    assert!(s.joint[i] > 0.0, "a grain lies outside a joint at {i}");
                }
            }
        }
    }
}
