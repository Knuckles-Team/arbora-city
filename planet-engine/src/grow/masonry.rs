// spec: CITY-KIT-R026.6
//! Laid stones and road surfaces keep whole courses: the bond gives rows
//! of stones with a width spread, and a whole number of them fits the
//! tile. Each stone gets its own tilt, crown, chips and tone. The joint
//! has a depth, a width and a filling of sand or mortar that wears out
//! first. Asphalt is the bond with no stones (`stoneShare` zero):
//! aggregate in binder, with wear that bares the aggregate and seams
//! that crack.
//!
//! Every random number comes from the seed and the place; the arithmetic
//! is addition, multiplication, division and square root only, so a
//! native build and the WebAssembly build give equal bytes.

use super::{MasonryValues, field};

/// One stone of the bond: its course, its place and width in the row,
/// its own tilt, crown, chips and tone.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Stone {
    /// The course the stone lies in, counted from the tile's bottom.
    pub row: usize,
    /// The start of the stone in the row, metres from the tile's edge.
    pub x0_m: f32,
    /// The width of the stone, metres.
    pub width_m: f32,
    /// The width of the joint after the stone in its row, metres.
    pub joint_m: f32,
    /// The tilt of the stone's face, 0 to 1: its height share across
    /// the stone.
    pub tilt: f32,
    /// The direction of the tilt: 0 along x, 1 along y, 2 and 3 the
    /// diagonals.
    pub tilt_dir: u8,
    /// The crown of the stone, metres: its rise at the centre.
    pub crown_m: f32,
    /// The chips at the stone's corners, 0 to 3.
    pub chips: u8,
    /// The place of the chips.
    pub chip_seed: u32,
    /// The tone of the stone: its brightness share.
    pub tone: f32,
}

/// The masonry surface as it formed: every field per texel, tileable at
/// the recipe's size.
pub struct MasonrySurface {
    pub size_px: u32,
    /// The tile size in metres: the surface tiles at this period.
    pub period: f32,
    /// The whole number of courses that fits the tile.
    pub courses: usize,
    /// The height of one course, metres: the tile holds whole courses.
    pub course_h_m: f32,
    /// The stones of the bond, in course order; empty for asphalt.
    pub stones: Vec<Stone>,
    /// The stone each texel belongs to, in course order; -1 for the
    /// joint or the binder.
    pub stone_id: Vec<i32>,
    /// The depth of the joint at each texel, metres: it wears out
    /// first.
    pub joint_depth_m: Vec<f32>,
    /// The filling of sand or mortar in the joint, 0 to 1.
    pub filling: Vec<f32>,
    /// The aggregate bared by wear, 0 to 1: asphalt shows more of it
    /// with more wear.
    pub aggregate: Vec<f32>,
    /// The seams that crack with wear, 0 to 1.
    pub seam_crack: Vec<f32>,
    /// The final height of the surface, metres.
    pub height: Vec<f32>,
}

/// Grow the masonry surface: the bond of whole courses, the stones with
/// their own tilt, crown, chips and tone, the joints that wear out
/// first, and the asphalt when the recipe holds no stones.
pub fn grow(values: &MasonryValues, seed: u32, size_px: u32, period: f32) -> MasonrySurface {
    let n = size_px as usize;
    let nn = n * n;
    let wear = values.wear.clamp(0.0, 1.0);
    let share = values.stone_share.clamp(0.0, 1.0);
    let spread = values.width_spread.clamp(0.0, 1.0);

    // The whole number of courses that fits the tile: the tile holds
    // whole courses.
    let courses = ((period / values.course_height_m.max(0.01)).round() as usize).max(1);
    let course_h = period / courses as f32;

    // The base width of the joint: the mortar joint beside the stone, a
    // share of the course height, and a joint is as deep as it is wide.
    let g_base = 0.1 * course_h;

    let mut stones: Vec<Stone> = vec![];
    let mut row_start: Vec<usize> = vec![0; courses + 1];

    // The stones per course: a whole number of them fits the tile.
    let per_course = ((period / values.course_width_m.max(0.01)).round() as usize).max(1);
    // The running bond: the odd courses shift by half a pitch.
    let stagger = 0.5 * period / per_course as f32;

    if share > 0.0 {
        // The space the stones take at their full width: the joints
        // keep their base width.
        let span = period - per_course as f32 * g_base;
        for r in 0..courses {
            // The raw widths from the spread, normalised so the row
            // closes the tile exactly.
            let mut raw = vec![0.0f32; per_course];
            let mut sum = 0.0f32;
            for j in 0..per_course {
                let u = field::hash(seed, r as i64, j as i64) as f32 / 4_294_967_296.0;
                let w = (1.0 - spread) + spread * u;
                raw[j] = w;
                sum += w;
            }
            // Below the full share the stones narrow and the joints
            // widen; at zero share there are no stones at all.
            let g = g_base + (1.0 - share) * span / per_course as f32;
            let mut x = if r % 2 == 0 { 0.0 } else { stagger };
            for j in 0..per_course {
                let sid = stones.len() as i64;
                let h = |salt: i64| field::hash(seed, sid, salt) as f32 / 4_294_967_296.0;
                let w = share * span * raw[j] / sum;
                stones.push(Stone {
                    row: r,
                    x0_m: x,
                    width_m: w,
                    joint_m: g,
                    tilt: h(1),
                    tilt_dir: (field::hash(seed, sid, 2) % 4) as u8,
                    crown_m: 0.001 + 0.003 * h(3),
                    chips: (h(4) * 4.0) as u8,
                    chip_seed: field::hash(seed, sid, 5),
                    tone: 0.85 + 0.3 * h(6),
                });
                x += w + g;
            }
            row_start[r + 1] = stones.len();
        }
    }

    let mut stone_id = vec![-1i32; nn];
    let mut joint_depth = vec![0.0f32; nn];
    let mut filling = vec![0.0f32; nn];
    let mut aggregate = vec![0.0f32; nn];
    let mut seam_crack = vec![0.0f32; nn];
    let mut height = vec![0.0f32; nn];

    // The wear of the joint and of the stone: the joint wears out
    // first, the stone keeps most of its crown.
    let joint_wear = 0.85 * wear;
    let stone_wear = 0.25 * wear;
    // The baring of the asphalt: wear polishes the binder and bares the
    // aggregate. The smoothstep polynomial, no trigonometry.
    let bare = wear * wear * (3.0 - 2.0 * wear);

    for y in 0..n {
        let py = y as f32 / n as f32 * period;
        for x in 0..n {
            let px = x as f32 / n as f32 * period;
            let i = y * n + x;

            // The course of the texel and the grain within it, tileable.
            let m = py / course_h;
            let frac = m - m.floor();
            let r = (m.floor() as usize).min(courses - 1);
            let v = frac; // the share along the course
            let grain = 0.5 + 0.5 * field::gradient_noise(seed ^ 0x31, px, py, period, 64, 64);

            if share > 0.0 {
                // The stone of the texel, or the joint around it.
                let mut u = px;
                if r % 2 != 0 {
                    u = px - stagger;
                    if u < 0.0 {
                        u += period;
                    }
                }
                let mut found = -1i32;
                let mut t = 0.0f32;
                let mut k = row_start[r];
                while k < row_start[r + 1] {
                    let s = &stones[k];
                    if u >= s.x0_m && u < s.x0_m + s.width_m {
                        found = k as i32;
                        t = (u - s.x0_m) / s.width_m;
                        break;
                    }
                    k += 1;
                }
                if found >= 0 {
                    let s = &stones[found as usize];
                    // The crown: a parabola over the width and along the
                    // course, worn flat by the wear.
                    let across = 4.0 * t * (1.0 - t);
                    let along = 4.0 * v * (1.0 - v);
                    let crown = s.crown_m * across * (0.7 + 0.3 * along) * (1.0 - stone_wear);
                    // The tilt of the face in its own direction.
                    let tilt_m = s.tilt * 0.003 * (1.0 - stone_wear);
                    let tilt = match s.tilt_dir {
                        0 => (t - 0.5) * tilt_m,
                        1 => (v - 0.5) * tilt_m,
                        2 => ((t - 0.5) + (v - 0.5)) * 0.5 * tilt_m,
                        _ => ((t - 0.5) - (v - 0.5)) * 0.5 * tilt_m,
                    };
                    // The chips at the stone's corners.
                    let mut chips = 0.0f32;
                    let rad = 0.25 * s.width_m.min(course_h);
                    for c in 0..s.chips {
                        let (cx, cy) = match c {
                            0 => (0.0, 0.0),
                            1 => (s.width_m, 0.0),
                            2 => (0.0, course_h),
                            _ => (s.width_m, course_h),
                        };
                        let dx = t * s.width_m - cx;
                        let dy = v * course_h - cy;
                        let d = (dx * dx + dy * dy).sqrt();
                        if d < rad {
                            chips += 0.0015 * (1.0 - d / rad);
                        }
                    }
                    // The stone stands proud of the joint, about half
                    // the joint's width, and wears slowly.
                    let rise = 0.5 * s.joint_m * (1.0 - stone_wear);
                    stone_id[i] = found;
                    filling[i] = grain;
                    height[i] = rise + crown + tilt - chips;
                } else {
                    // The joint: as deep as it is wide and wearing out
                    // first; the filling of sand or mortar lies in it.
                    let g = stones[row_start[r]].joint_m;
                    let depth = g * (1.0 - joint_wear);
                    joint_depth[i] = depth;
                    filling[i] = grain;
                    height[i] = -depth * (1.0 - 0.2 * grain);
                }
            } else {
                // Asphalt: the bond with no stones. The binder bares its
                // aggregate with the wear and the seams at the course
                // boundaries crack with it.
                let a = ((grain - 0.55) / 0.45).max(0.0).min(1.0) * bare;
                aggregate[i] = a;
                filling[i] = grain;
                let d = frac.min(1.0 - frac) * course_h;
                let crack = bare * (1.0 - (d / (0.1 * course_h)).min(1.0));
                seam_crack[i] = crack;
                joint_depth[i] = 0.004 * crack;
                height[i] = -0.002 + 0.004 * a - 0.005 * crack;
            }
        }
    }

    MasonrySurface {
        size_px,
        period,
        courses,
        course_h_m: course_h,
        stones,
        stone_id,
        joint_depth_m: joint_depth,
        filling,
        aggregate,
        seam_crack,
        height,
    }
}

// spec: CITY-KIT-R026.6
#[cfg(test)]
mod tests {
    use super::*;

    /// The four bonds of the test, at 512 px: setts, ashlar, cobbles
    /// and asphalt.
    fn fixtures() -> [MasonryValues; 4] {
        [
            // Setts: small stones, close joints, some spread.
            MasonryValues {
                stone_color: [0x6e, 0x66, 0x5c],
                joint_color: [0x3c, 0x36, 0x2e],
                filling_color: [0x8a, 0x7a, 0x5a],
                course_width_m: 0.15,
                course_height_m: 0.08,
                width_spread: 0.5,
                stone_share: 1.0,
                wear: 0.2,
            },
            // Ashlar: great blocks, few joints.
            MasonryValues {
                stone_color: [0x9a, 0x8a, 0x72],
                joint_color: [0x3c, 0x36, 0x2e],
                filling_color: [0x8a, 0x7a, 0x5a],
                course_width_m: 0.8,
                course_height_m: 0.25,
                width_spread: 0.15,
                stone_share: 1.0,
                wear: 0.05,
            },
            // Cobbles: small, round-ish, wide spread, worn.
            MasonryValues {
                stone_color: [0x7a, 0x72, 0x66],
                joint_color: [0x3c, 0x36, 0x2e],
                filling_color: [0x8a, 0x7a, 0x5a],
                course_width_m: 0.12,
                course_height_m: 0.1,
                width_spread: 0.9,
                stone_share: 0.85,
                wear: 0.4,
            },
            // Asphalt: the bond with no stones.
            MasonryValues {
                stone_color: [0x6e, 0x66, 0x5c],
                joint_color: [0x2e, 0x2c, 0x2a],
                filling_color: [0x8a, 0x82, 0x76],
                course_width_m: 0.5,
                course_height_m: 0.1,
                width_spread: 0.0,
                stone_share: 0.0,
                wear: 0.6,
            },
        ]
    }

    /// The mean of a field over the texels the predicate picks.
    fn mean_where(field: &[f32], pred: impl Fn(usize) -> bool) -> f32 {
        let mut sum = 0.0f32;
        let mut count = 0usize;
        for (i, &v) in field.iter().enumerate() {
            if pred(i) {
                sum += v;
                count += 1;
            }
        }
        if count == 0 {
            0.0
        } else {
            sum / count as f32
        }
    }

    #[test]
    fn courses_close_and_joints_wear_first() {
        let fixtures = fixtures();
        let names = ["setts", "ashlar", "cobbles", "asphalt"];
        let surfaces: Vec<MasonrySurface> = fixtures
            .iter()
            .map(|v| grow(v, 20_261_229, 512, 2.0))
            .collect();

        // Each tile holds whole courses, and every row of stones closes
        // the tile: the widths and the joints add up to the period.
        for (k, name) in names.iter().enumerate() {
            let surface = &surfaces[k];
            assert!(
                surface.courses >= 1,
                "{name}: the tile holds courses, got {}",
                surface.courses
            );
            let closed = surface.courses as f32 * surface.course_h_m - surface.period;
            assert!(
                closed.abs() < 1e-4,
                "{name}: whole courses fit the tile: {} x {:.6} != {:.6}",
                surface.courses,
                surface.course_h_m,
                surface.period
            );
            if name == &"asphalt" {
                continue; // asphalt is the bond with no stones
            }
            // The rows: sum of width and joint per course.
            let mut row_sum = [0.0f32; 64];
            let mut row_count = [0usize; 64];
            for stone in &surface.stones {
                assert!(stone.row < 64, "{name}: course {} beyond the rows", stone.row);
                row_sum[stone.row] += stone.width_m + stone.joint_m;
                row_count[stone.row] += 1;
            }
            for r in 0..surface.courses {
                assert!(row_count[r] >= 1, "{name}: course {r} holds stones");
                let diff = row_sum[r] - surface.period;
                assert!(
                    diff.abs() < 1e-4,
                    "{name}: course {r} closes the tile: sum {:.6} != {:.6}",
                    row_sum[r],
                    surface.period
                );
            }
        }

        // No two stones are equal: every stone keeps its own tilt,
        // crown, chips and tone.
        let setts = &surfaces[0];
        let mut fingerprints: Vec<(f32, f32, f32, u8, u32)> = setts
            .stones
            .iter()
            .map(|s| (s.crown_m, s.tone, s.tilt, s.chips, s.chip_seed))
            .collect();
        fingerprints.sort_by(|a, b| {
            a.partial_cmp(b).unwrap()
        });
        for w in fingerprints.windows(2) {
            assert_ne!(w[0], w[1], "no two stones are equal");
        }
        assert!(setts.stones.len() >= 100, "the bond holds stones");

        // With wear the joint falls before the stone: the same bond at
        // wear 0 and wear 1 loses its joints far more than its stones.
        let v = fixtures[0];
        let fresh = grow(
            &MasonryValues { wear: 0.0, ..v },
            20_261_229,
            512,
            2.0,
        );
        let worn = grow(
            &MasonryValues { wear: 1.0, ..v },
            20_261_229,
            512,
            2.0,
        );
        let joint0 = mean_where(&fresh.joint_depth_m, |i| fresh.stone_id[i] < 0);
        let joint1 = mean_where(&worn.joint_depth_m, |i| worn.stone_id[i] < 0);
        let stone0 = mean_where(&fresh.height, |i| fresh.stone_id[i] >= 0);
        let stone1 = mean_where(&worn.height, |i| worn.stone_id[i] >= 0);
        assert!(joint0 > 0.0 && stone0 > 0.0, "the joint and the stone stand");
        let joint_loss = (joint0 - joint1) / joint0;
        let stone_loss = (stone0 - stone1) / stone0;
        assert!(
            joint_loss > stone_loss,
            "the joint falls before the stone: joint {:.3} vs stone {:.3}",
            joint_loss,
            stone_loss
        );

        // Asphalt shows more aggregate with more wear, and its seams
        // crack with the wear.
        let asphalt = &fixtures[3];
        let cool = grow(
            &MasonryValues { wear: 0.05, ..*asphalt },
            20_261_229,
            512,
            2.0,
        );
        let hot = grow(
            &MasonryValues { wear: 0.95, ..*asphalt },
            20_261_229,
            512,
            2.0,
        );
        assert!(cool.stones.is_empty(), "asphalt is the bond with no stones");
        let agg0 = mean_where(&cool.aggregate, |_| true);
        let agg1 = mean_where(&hot.aggregate, |_| true);
        assert!(
            agg1 > agg0,
            "asphalt shows more aggregate with more wear: {agg1:.4} vs {agg0:.4}"
        );
        let seam0 = mean_where(&cool.seam_crack, |_| true);
        let seam1 = mean_where(&hot.seam_crack, |_| true);
        assert!(seam1 > seam0, "the seams crack with the wear: {seam1:.4} vs {seam0:.4}");
    }
}
