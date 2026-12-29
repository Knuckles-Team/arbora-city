// spec: CITY-KIT-R026.5
//! Ground builds up by what falls on it: a bed of soil, sand or gravel has
//! a grain size spread; leaves, needles, straw, twigs and pebbles fall one
//! by one, rest on what lies there, bend over it and sink with age; each
//! piece has its own shape, colour and state of rot; grass and low plants
//! spread from seeds in patches; water lies in the low places and darkens
//! the soil. A finer piece sifts into the bed and is not held, and a piece
//! rests on the bed only when it is larger than the local grain size.
//!
//! Every random number comes from the seed and the place; the arithmetic
//! is addition, multiplication, division and square root only, so a native
//! build and the WebAssembly build give equal bytes.

use super::{GroundValues, field};

/// One piece of the litter: its kind, its place and its shape, its state
/// of rot and its shade. The pieces are placed one by one, in order.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Piece {
    /// The kind of the piece: 0 leaf, 1 needle, 2 straw, 3 twig, 4 pebble.
    pub kind: u8,
    /// The centre of the piece in metres on the tile.
    pub cx_m: f32,
    pub cy_m: f32,
    /// The direction of the piece: 0 along x, 1 along y, 2 and 3 the
    /// diagonals.
    pub dir: u8,
    /// The length and the width of the piece, metres.
    pub length_m: f32,
    pub width_m: f32,
    /// The fresh thickness of the piece, metres: it sinks with the rot.
    pub thickness_m: f32,
    /// The state of rot, 0 fresh to 1 fully rotted.
    pub age: f32,
    /// The shade of the piece: an older piece is darker.
    pub shade: f32,
    /// The bottom height of the piece at its centre, metres: it rests on
    /// what lies there when it falls.
    pub bottom_m: f32,
}

/// The ground surface as it formed: every field per texel, tileable at the
/// recipe's size.
pub struct GroundSurface {
    pub size_px: u32,
    /// The tile size in metres: the surface tiles at this period.
    pub period: f32,
    /// The final height of the surface, metres: the bed and the pieces.
    pub height: Vec<f32>,
    /// The bed surface, metres: the datum with its grain bumps.
    pub bed: Vec<f32>,
    /// The local grain size, metres: the bed's grain size spread.
    pub grain: Vec<f32>,
    /// The piece each texel belongs to, in placement order; -1 for the bed.
    pub piece_id: Vec<i32>,
    /// The bottom height of each piece texel: it rests on what lies there.
    pub piece_bottom: Vec<f32>,
    /// The water in the low places, 0..1: it darkens the soil.
    pub water: Vec<f32>,
    /// The grass patches from the seeds, 0..1.
    pub grass: Vec<f32>,
    /// The pieces that the bed held, in placement order.
    pub pieces: Vec<Piece>,
    /// The pieces the bed did not hold: the finer ones sift in.
    pub sifted: usize,
}

/// The texels a piece covers: the wrapped distance to its segment no
/// larger than half its width. A piece narrower than a texel still covers
/// its own centre texel, so the footprint is never empty.
pub fn footprint(piece: &Piece, period: f32, size_px: u32) -> Vec<usize> {
    let n = size_px as usize;
    let scale = size_px as f32 / period; // texels per metre
    let inv = (0.5f32).sqrt();
    let (dx, dy) = match piece.dir {
        0 => (1.0, 0.0),
        1 => (0.0, 1.0),
        2 => (inv, inv),
        _ => (inv, -inv),
    };
    let hl = piece.length_m * 0.5 * scale; // the half length, texels
    let hw = piece.width_m * 0.5 * scale; // the half width, texels
    let cx = piece.cx_m * scale;
    let cy = piece.cy_m * scale;
    let mut out: Vec<usize> = vec![];
    // The nine wrapped copies of the segment: the ones whose box cannot
    // reach the tile are skipped.
    for oy in -1..=1i32 {
        for ox in -1..=1i32 {
            let mx = cx + ox as f32 * n as f32;
            let my = cy + oy as f32 * n as f32;
            let ax = mx - dx * hl;
            let ay = my - dy * hl;
            let bx = mx + dx * hl;
            let by = my + dy * hl;
            let x0 = ((ax.min(bx) - hw).floor() as i64).max(0);
            let x1 = ((ax.max(bx) + hw).ceil() as i64).min(n as i64 - 1);
            let y0 = ((ay.min(by) - hw).floor() as i64).max(0);
            let y1 = ((ay.max(by) + hw).ceil() as i64).min(n as i64 - 1);
            if x0 > x1 || y0 > y1 {
                continue;
            }
            let x0 = x0 as usize;
            let x1 = x1 as usize;
            let y0 = y0 as usize;
            let y1 = y1 as usize;
            let abx = bx - ax;
            let aby = by - ay;
            let ab2 = abx * abx + aby * aby;
            if ab2 <= 0.0 {
                continue;
            }
            for y in y0..=y1 {
                for x in x0..=x1 {
                    let px = x as f32;
                    let py = y as f32;
                    let mut t = ((px - ax) * abx + (py - ay) * aby) / ab2;
                    t = t.clamp(0.0, 1.0);
                    let qx = ax + t * abx - px;
                    let qy = ay + t * aby - py;
                    if qx * qx + qy * qy <= hw * hw {
                        let i = y * n + x;
                        if !out.contains(&i) {
                            out.push(i);
                        }
                    }
                }
            }
        }
    }
    // The centre texel of the piece: the piece always covers it, so the
    // engine and the gate place and replay the very same texels, even
    // when the piece is finer than a texel.
    let c = ((cy as i64).rem_euclid(n as i64) as usize) * n
        + ((cx as i64).rem_euclid(n as i64) as usize);
    if !out.contains(&c) {
        out.push(c);
    }
    out
}

/// Grow the ground surface: the bed with its grain size spread, the pieces
/// falling one by one and resting on what lies there, the grass patches
/// from the seeds and the water in the low places. A finer piece sifts
/// into the bed and is not held; a piece rests on the bed only when it is
/// larger than the local grain size.
pub fn grow(values: &GroundValues, seed: u32, size_px: u32, period: f32) -> GroundSurface {
    let n = size_px as usize;
    let nn = n * n;

    // The bed: its grain size spread around the recipe's grain size, and
    // its bumps within the grain size.
    let mut grain = vec![0.0f32; nn];
    let mut bed = vec![0.0f32; nn];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            let spread = field::gradient_noise(seed ^ 0x6A_3C, px, py, period, 16, 16) * 0.5 + 0.5;
            let g = values.grain_size_m * (0.5 + 0.5 * spread);
            grain[i] = g;
            bed[i] = g * 0.2 * field::gradient_noise(seed ^ 0x8B, px, py, period, 24, 24);
        }
    }

    // The water lies in the low places: the depth of the hollow against
    // the bed's own bumps, so it is a share of the surface, not a length.
    let water: Vec<f32> = (0..nn)
        .map(|i| {
            let hollow = (-bed[i] / (grain[i] * 0.2)).max(0.0);
            hollow.min(1.0)
        })
        .collect();

    // The grass and low plants spread from seeds in patches.
    let mut grass = vec![0.0f32; nn];
    let seeds = 24i64;
    let r = (n as f32 / 6.0) as i64;
    for s in 0..seeds {
        let scx = (field::hash(seed, s, 211) % 10_000) as f32 / 10_000.0 * n as f32;
        let scy = (field::hash(seed, s, 212) % 10_000) as f32 / 10_000.0 * n as f32;
        for dy in -r..=r {
            for dx in -r..=r {
                let d = ((dx * dx + dy * dy) as f32).sqrt();
                if d < r as f32 {
                    let f = 1.0 - d / r as f32;
                    let v = f * f;
                    let x = ((scx as i64 + dx).rem_euclid(n as i64)) as usize;
                    let y = ((scy as i64 + dy).rem_euclid(n as i64)) as usize;
                    let i = y * n + x;
                    if v > grass[i] {
                        grass[i] = v;
                    }
                }
            }
        }
    }

    // The pieces fall one by one: each rests on what lies there and bends
    // over it, the finer ones sift into the bed, and the cover stops at
    // the recipe's share.
    let mut height = bed.clone();
    let mut piece_id = vec![-1i32; nn];
    let mut piece_bottom = vec![0.0f32; nn];
    let mut pieces: Vec<Piece> = vec![];
    let mut sifted = 0usize;
    let mut covered = 0usize;
    let target = (values.cover_share * nn as f32) as usize;
    let mut attempts = 0usize;
    while covered < target && attempts < 500_000 {
        attempts += 1;
        let a = attempts as i64;
        let u = |salt: i64| field::hash(seed, a, salt) as f32 / 4_294_967_296.0;
        let h1 = u(101);
        let kind: u8 = if h1 < 0.25 {
            0
        } else if h1 < 0.5 {
            1
        } else if h1 < 0.7 {
            2
        } else if h1 < 0.85 {
            3
        } else {
            4
        };
        let (l0, l1, w0, w1, t0, t1) = match kind {
            0 => (0.05, 0.09, 0.03, 0.06, 0.003, 0.005), // leaf
            1 => (0.02, 0.04, 0.005, 0.009, 0.0015, 0.0025), // needle
            2 => (0.03, 0.07, 0.006, 0.012, 0.0015, 0.0025), // straw
            3 => (0.08, 0.16, 0.008, 0.018, 0.005, 0.008), // twig
            _ => (0.02, 0.06, 0.02, 0.05, 0.008, 0.014),  // pebble
        };
        let length_m = l0 + (l1 - l0) * u(104);
        let width_m = w0 + (w1 - w0) * u(105);
        let thickness_m = t0 + (t1 - t0) * u(106);
        let cx_m = u(102) * period;
        let cy_m = u(103) * period;
        let dir = (field::hash(seed, a, 107) % 4) as u8;
        let age = (u(108) * (0.4 + 1.2 * values.rot_share)).min(1.0);

        // The bed holds the piece only when it is larger than the local
        // grain size: the finer ones sift in.
        let xtc = (cx_m / period * n as f32) as usize;
        let ytc = (cy_m / period * n as f32) as usize;
        let g = grain[(ytc % n) * n + xtc % n];
        if width_m <= g {
            sifted += 1;
            continue;
        }

        let piece = Piece {
            kind,
            cx_m,
            cy_m,
            dir,
            length_m,
            width_m,
            thickness_m,
            age,
            shade: 1.0 - 0.45 * age,
            bottom_m: 0.0,
        };
        let texels = footprint(&piece, period, size_px);
        // The centre texel of the piece: where its bottom is measured.
        let c = ((cy_m / period * n as f32) as i64).rem_euclid(n as i64) as usize * n
            + ((cx_m / period * n as f32) as i64).rem_euclid(n as i64) as usize;
        let index = pieces.len() as i32;
        let flat = thickness_m * (1.0 - 0.5 * age);
        let mut piece = piece;
        piece.bottom_m = height[c];
        for &i in &texels {
            // The piece rests on what lies there and bends over it.
            piece_bottom[i] = height[i];
            height[i] = piece_bottom[i] + flat;
            if piece_id[i] < 0 {
                covered += 1;
            }
            piece_id[i] = index;
        }
        pieces.push(piece);
    }

    GroundSurface {
        size_px,
        period,
        height,
        bed,
        grain,
        piece_id,
        piece_bottom,
        water,
        grass,
        pieces,
        sifted,
    }
}

// spec: CITY-KIT-R026.5
#[cfg(test)]
mod tests {
    use super::*;

    /// The four beds of the test, at 512 px: litter, sand, mud and gravel.
    fn fixtures() -> [GroundValues; 4] {
        [
            GroundValues {
                bed_color: [0x5c, 0x4a, 0x38],
                piece_color: [0x8a, 0x7a, 0x5a],
                grain_size_m: 0.004,
                cover_share: 0.25,
                rot_share: 0.3,
            },
            GroundValues {
                bed_color: [0xc2, 0xb2, 0x8a],
                piece_color: [0x8a, 0x7a, 0x5a],
                grain_size_m: 0.03,
                cover_share: 0.25,
                rot_share: 0.3,
            },
            GroundValues {
                bed_color: [0x4a, 0x3e, 0x30],
                piece_color: [0x8a, 0x7a, 0x5a],
                grain_size_m: 0.008,
                cover_share: 0.4,
                rot_share: 0.6,
            },
            GroundValues {
                bed_color: [0x6e, 0x66, 0x5c],
                piece_color: [0x8a, 0x7a, 0x5a],
                grain_size_m: 0.06,
                cover_share: 0.15,
                rot_share: 0.2,
            },
        ]
    }

    /// The one millimetre the pieces may not float or cut by.
    const MM: f32 = 0.001;

    /// Replay the placement: no piece floats or cuts through the one below
    /// by more than a millimetre, and the replayed height equals the
    /// grown one. The replay accumulates the height itself: each piece's
    /// bottom is the support where it fell, and its top follows texel by
    /// texel, so the piece bends over what lies there.
    fn replay_rests(surface: &GroundSurface) -> f32 {
        let n = surface.size_px as usize;
        let mut height = surface.bed.clone();
        let mut worst = 0.0f32;
        for piece in &surface.pieces {
            let texels = footprint(piece, surface.period, surface.size_px);
            assert!(!texels.is_empty(), "a piece covers no texel");
            // The centre texel: the piece rests on the support there.
            let c = ((piece.cy_m / surface.period * surface.size_px as f32) as i64)
                .rem_euclid(n as i64) as usize
                * n
                + ((piece.cx_m / surface.period * surface.size_px as f32) as i64)
                    .rem_euclid(n as i64) as usize;
            let diff = (piece.bottom_m - height[c]).abs();
            if diff > worst {
                worst = diff;
            }
            let flat = piece.thickness_m * (1.0 - 0.5 * piece.age);
            for &i in &texels {
                // The top follows the support: the piece bends over it.
                height[i] += flat;
            }
        }
        // The replayed surface is the grown surface.
        for i in 0..n * n {
            let diff = (height[i] - surface.height[i]).abs();
            if diff > worst {
                worst = diff;
            }
        }
        worst
    }

    /// The cover share of the surface: the texels a piece covers.
    fn cover_share_of(surface: &GroundSurface) -> f32 {
        let mut covered = 0usize;
        for &id in &surface.piece_id {
            if id >= 0 {
                covered += 1;
            }
        }
        covered as f32 / surface.piece_id.len() as f32
    }

    #[test]
    fn pieces_rest_on_each_other_and_rot_with_age() {
        let fixtures = fixtures();
        let surfaces: Vec<GroundSurface> = fixtures
            .iter()
            .map(|v| grow(v, 20_261_229, 512, 2.0))
            .collect();

        // No piece floats or cuts through the one below by more than a
        // millimetre, on every bed.
        for (name, surface) in ["litter", "sand", "mud", "gravel"]
            .iter()
            .zip(&surfaces)
        {
            assert!(
                surface.pieces.len() >= 100,
                "{name}: the bed holds pieces, got {}",
                surface.pieces.len()
            );
            let worst = replay_rests(surface);
            assert!(worst <= MM, "{name}: no piece floats or cuts by more than 1 mm: {worst}");
        }

        // An older piece is darker and flatter: on the mud bed, whose rot
        // share leaves both young and old leaves, the old leaves are darker
        // and flatter than the young.
        let mud = &surfaces[2];
        let mut young_shade = 0.0f32;
        let mut young_flat = 0.0f32;
        let mut young_count = 0usize;
        let mut old_shade = 0.0f32;
        let mut old_flat = 0.0f32;
        let mut old_count = 0usize;
        for piece in &mud.pieces {
            if piece.kind != 0 {
                continue; // the leaves only, one kind
            }
            let flat = piece.thickness_m * (1.0 - 0.5 * piece.age);
            if piece.age <= 0.3 {
                young_shade += piece.shade;
                young_flat += flat;
                young_count += 1;
            } else if piece.age >= 0.7 {
                old_shade += piece.shade;
                old_flat += flat;
                old_count += 1;
            }
        }
        assert!(young_count >= 50 && old_count >= 50, "both ages present: {young_count} young, {old_count} old");
        let young_mean_shade = young_shade / young_count as f32;
        let old_mean_shade = old_shade / old_count as f32;
        let young_mean_flat = young_flat / young_count as f32;
        let old_mean_flat = old_flat / old_count as f32;
        assert!(old_mean_shade < young_mean_shade, "an older piece is darker");
        assert!(old_mean_flat < young_mean_flat, "an older piece is flatter");

        // The cover share is within 5 percent of the recipe.
        for (k, name) in ["litter", "sand", "mud", "gravel"].iter().enumerate() {
            let surface = &surfaces[k];
            let recipe = &fixtures[k];
            let measured = cover_share_of(surface);
            let diff = (measured - recipe.cover_share).abs();
            assert!(
                diff <= 0.05,
                "{name}: cover share {measured:.3} within 5 percent of {:.3}",
                recipe.cover_share
            );
        }

        // Sand holds no piece below its grain size: every held piece is
        // larger than the local grain, and the finer ones sifted in.
        let sand = &surfaces[1];
        assert!(sand.sifted > 0, "the finer pieces sift into the sand");
        let n = sand.size_px as usize;
        for (index, piece) in sand.pieces.iter().enumerate() {
            let x = (piece.cx_m / sand.period * sand.size_px as f32) as usize;
            let y = (piece.cy_m / sand.period * sand.size_px as f32) as usize;
            let g = sand.grain[(y % n) * n + x % n];
            assert!(
                piece.width_m > g,
                "piece {index} rests: width {:.4} above the grain {:.4}",
                piece.width_m,
                g
            );
        }
    }
}