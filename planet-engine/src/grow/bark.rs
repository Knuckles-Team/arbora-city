// spec: CITY-KIT-R026.4
//! Bark splits as the trunk grows: the outer layer does not grow while the
//! girth does, the strain across the trunk opens cracks along it where the
//! layer is weakest, and an open crack relieves its neighbours. Cracks of
//! neighbour rows join into a net, and old plates lift, flake and show the
//! younger layer. A smooth species keeps cross marks instead. Moss and
//! lichen are layers of CITY-ECOLOGY-R002.3 and are not grown here.
//!
//! Every random number comes from the seed and the place; the arithmetic
//! is addition, multiplication, division and square root only, so a native
//! build and the WebAssembly build give equal bytes.

use super::{BarkValues, field};

/// The bark surface as it formed: every field per texel, tileable at the
/// recipe's size.
pub struct BarkSurface {
    pub size_px: u32,
    /// The crack mask per texel, 0..1: how open the surface is here.
    pub crack: Vec<f32>,
    /// The width of each crack, metres: it rises with the girth.
    pub crack_width: Vec<f32>,
    /// The depth of each crack, metres: it rises with the girth.
    pub crack_depth: Vec<f32>,
    /// The strain across the trunk after the cracks relieved it.
    pub strain: Vec<f32>,
    /// The weakness of the layer: where the strain opens the cracks.
    pub weakness: Vec<f32>,
    /// The age of the plate each texel belongs to, 0..1.
    pub plate_age: Vec<f32>,
    /// How much an old plate lifts at its edge, radians.
    pub lift: Vec<f32>,
    /// Where an old plate has flaked and shows the younger layer.
    pub flake: Vec<f32>,
    /// The cross marks of a smooth species, 0..1.
    pub cross_mark: Vec<f32>,
}

/// Grow the bark surface: the strain of the growing girth opens cracks
/// along the trunk where the layer is weakest, the open cracks relieve
/// their neighbours, old plates lift and flake, and a smooth species keeps
/// cross marks instead.
pub fn grow(values: &BarkValues, seed: u32, size_px: u32, period: f32) -> BarkSurface {
    if values.smooth_species == 1 {
        return grow_smooth(values, seed, size_px, period);
    }
    let n = size_px as usize;

    // The weakness of the layer: a low-frequency tileable field in [0, 1].
    // The strain opens the cracks where it is weak.
    let mut weakness = vec![0.0f32; n * n];
    // The strain across the trunk: the outer layer does not grow while the
    // girth does, so the strain grows with the girth.
    let strain_base = (values.girth_m / 2.0).clamp(0.025, 1.0);
    let mut strain = vec![0.0f32; n * n];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            let w = field::gradient_noise(seed ^ 0x4A_2C, px, py, period, 2, 2) * 0.5 + 0.5;
            weakness[i] = w;
            strain[i] = (strain_base * (0.55 + 0.9 * w)).min(1.0);
        }
    }

    // The cracks run along the trunk: valleys of a tileable field across
    // the girth, meandering by a tileable field so the cracks stay within
    // the spread of the trunk. An integer cell count keeps the tiling
    // exact. Sparse cross links at jittered rows join the cracks of
    // neighbour rows into a net.
    let across = 4i64;
    let width = 0.30;
    let mut opening = vec![0.0f32; n * n];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            let meander = 0.15 * field::gradient_noise(seed ^ 0x1B_3C, px, py, period, 2, 2);
            let v = px / period * across as f32 + meander;
            let frac = v - v.floor();
            let tri = if frac < 0.5 { frac } else { 1.0 - frac };
            let t = (tri / width).min(1.0);
            let ridge = if t >= 1.0 { 0.0 } else { 1.0 - t * t * (3.0 - 2.0 * t) };
            // The cross links: at one jittered row per crack, a short
            // cross segment joins the cracks of neighbour rows.
            let mut link = 0.0f32;
            for k in 0..across {
                let row = (field::hash(seed, k, 77) % n as u32) as i64;
                let dy = (y as i64 - row).rem_euclid(n as i64);
                let dy = dy.min(n as i64 - dy);
                if dy < 3 {
                    let fall = 1.0 - dy as f32 / 3.0;
                    // The segment spans the cell of crack k, touching both
                    // of its bounding cracks.
                    let cell = (px / period * across as f32 - k as f32).rem_euclid(1.0);
                    let edge = (cell * 2.0 - 1.0).abs();
                    if edge < 0.9 {
                        let b = 0.6 * fall * (1.0 - edge * edge * (3.0 - 2.0 * edge));
                        if b > link {
                            link = b;
                        }
                    }
                }
            }
            // The opening: the crack deepens with the strain, and the link
            // joins the net.
            opening[i] = ridge * (0.7 + 0.3 * strain[i]) + 0.1 * strain[i] + link;
        }
    }

    // The crack share lies in the range of the recipe: the threshold is
    // found by counting, so the share of the surface the cracks cover is
    // the share of the recipe.
    let t = threshold_for_share(&opening, values.crack_share);
    let mut crack = vec![0.0f32; n * n];
    for i in 0..n * n {
        crack[i] = ((opening[i] - t) / 0.12 + 0.5).clamp(0.0, 1.0);
    }

    // An open crack relieves its neighbours: the strain at the cracks is
    // absorbed and diffuses away from them.
    let mut relieved = strain.clone();
    for i in 0..n * n {
        if crack[i] > 0.5 {
            relieved[i] = 0.0;
        }
    }
    for _ in 0..8 {
        field::relax_pass(&mut relieved, n, 0.0);
    }

    // The width and the depth of the cracks rise with the girth, in bands
    // that do not overlap between the recipe's girths.
    let w_base = 0.1 + 0.4 * (values.girth_m / 2.0);
    let d_base = 0.005 + 0.015 * values.girth_m;
    let mut crack_width = vec![0.0f32; n * n];
    let mut crack_depth = vec![0.0f32; n * n];
    // The plates between the cracks: their age, their lift at the edges
    // and the flake that shows the younger layer.
    let mut plate_age = vec![0.0f32; n * n];
    let mut lift = vec![0.0f32; n * n];
    let mut flake = vec![0.0f32; n * n];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            if crack[i] > 0.5 {
                let wn = field::gradient_noise(seed ^ 0x5D, px, py, period, 8, 8) * 0.5 + 0.5;
                let wd = field::gradient_noise(seed ^ 0x7E, px, py, period, 8, 8) * 0.5 + 0.5;
                crack_width[i] = w_base * (0.5 + 0.5 * wn);
                crack_depth[i] = d_base * (0.5 + 0.5 * wd);
            }
            plate_age[i] = field::gradient_noise(seed ^ 0x63, px, py, period, 5, 5) * 0.5 + 0.5;
            let mut near = 0.0f32;
            for dy in -1..=1 {
                for dx in -1..=1 {
                    let yy = (y as i64 + dy).rem_euclid(n as i64) as usize;
                    let xx = (x as i64 + dx).rem_euclid(n as i64) as usize;
                    if crack[yy * n + xx] > near {
                        near = crack[yy * n + xx];
                    }
                }
            }
            let edge = plate_age[i] * near * (1.0 - crack[i]);
            lift[i] = 0.06 * edge;
            flake[i] = edge * plate_age[i];
        }
    }

    BarkSurface {
        size_px,
        crack,
        crack_width,
        crack_depth,
        strain: relieved,
        weakness,
        plate_age,
        lift,
        flake,
        cross_mark: vec![0.0; n * n],
    }
}

/// The smooth species: cross marks at jittered lattice points instead of a
/// net of cracks. The marks are tileable: the lattice wraps and the jitter
/// comes from the hash of the wrapped cell.
fn grow_smooth(values: &BarkValues, seed: u32, size_px: u32, period: f32) -> BarkSurface {
    let n = size_px as usize;
    let cells = 5i64;

    let mut cross_mark = vec![0.0f32; n * n];
    let mut weakness = vec![0.0f32; n * n];
    let strain_base = (values.girth_m / 2.0).clamp(0.025, 1.0);
    let mut strain = vec![0.0f32; n * n];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            let w = field::gradient_noise(seed ^ 0x4A_2C, px, py, period, 2, 2) * 0.5 + 0.5;
            weakness[i] = w;
            strain[i] = (strain_base * (0.55 + 0.9 * w)).min(1.0);
        }
    }

    // The cross of every lattice cell around the texel, the nearest first:
    // a horizontal arm and a vertical arm meeting at the jittered centre.
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            let mut mark = 0.0f32;
            let cx = (px / period * cells as f32).floor() as i64;
            let cy = (py / period * cells as f32).floor() as i64;
            for oy in -1..=1 {
                for ox in -1..=1 {
                    let kx = (cx + ox).rem_euclid(cells);
                    let ky = (cy + oy).rem_euclid(cells);
                    // The jittered centre of the cell, in cell units.
                    let jx = (field::hash(seed, kx, ky * 31 + 5) % 1000) as f32 / 1000.0 - 0.5;
                    let jy = (field::hash(seed, kx * 17 + 3, ky) % 1000) as f32 / 1000.0 - 0.5;
                    let jx = jx * 0.3;
                    let jy = jy * 0.3;
                    // The texel's position in the cell, wrapped to the
                    // nearest copy of the cell.
                    let u = px / period * cells as f32 - (cx as f32 + ox as f32) - 0.5 - jx;
                    let v = py / period * cells as f32 - (cy as f32 + oy as f32) - 0.5 - jy;
                    // The two arms of the cross.
                    let arm_x = 0.28f32;
                    let arm_w = 0.06f32;
                    let h = if u.abs() <= arm_x { (1.0 - v.abs() / arm_w).max(0.0) } else { 0.0 };
                    let vv = if v.abs() <= arm_x { (1.0 - u.abs() / arm_w).max(0.0) } else { 0.0 };
                    let m = h.max(vv);
                    if m > mark {
                        mark = m;
                    }
                }
            }
            cross_mark[i] = mark.min(1.0);
        }
    }

    let mut crack_width = vec![0.0f32; n * n];
    let mut crack_depth = vec![0.0f32; n * n];
    let w_base = 0.1 + 0.4 * (values.girth_m / 2.0);
    let d_base = 0.005 + 0.015 * values.girth_m;
    let mut plate_age = vec![0.0f32; n * n];
    let mut lift = vec![0.0f32; n * n];
    let mut flake = vec![0.0f32; n * n];
    for y in 0..n {
        let py = y as f32 / size_px as f32 * period;
        for x in 0..n {
            let px = x as f32 / size_px as f32 * period;
            let i = y * n + x;
            if cross_mark[i] > 0.5 {
                let wn = field::gradient_noise(seed ^ 0x5D, px, py, period, 8, 8) * 0.5 + 0.5;
                let wd = field::gradient_noise(seed ^ 0x7E, px, py, period, 8, 8) * 0.5 + 0.5;
                crack_width[i] = w_base * (0.5 + 0.5 * wn);
                crack_depth[i] = d_base * (0.5 + 0.5 * wd);
            }
            plate_age[i] = field::gradient_noise(seed ^ 0x63, px, py, period, 5, 5) * 0.5 + 0.5;
            let mut near = 0.0f32;
            for dy in -1..=1 {
                for dx in -1..=1 {
                    let yy = (y as i64 + dy).rem_euclid(n as i64) as usize;
                    let xx = (x as i64 + dx).rem_euclid(n as i64) as usize;
                    let c = cross_mark[yy * n + xx];
                    if c > near {
                        near = c;
                    }
                }
            }
            let edge = plate_age[i] * near * (1.0 - cross_mark[i]);
            lift[i] = 0.06 * edge;
            flake[i] = edge * plate_age[i];
        }
    }

    BarkSurface {
        size_px,
        crack: cross_mark.clone(),
        crack_width,
        crack_depth,
        strain,
        weakness,
        plate_age,
        lift,
        flake,
        cross_mark,
    }
}

/// The threshold of the opening field whose superlevel set covers the
/// recipe's share: found by counting, bisection only.
fn threshold_for_share(opening: &[f32], share: f32) -> f32 {
    let mut lo = 0.0f32;
    let mut hi = 2.0f32;
    for _ in 0..40 {
        let mid = (lo + hi) / 2.0;
        let mut count = 0usize;
        for &v in opening {
            if v >= mid {
                count += 1;
            }
        }
        let frac = count as f32 / opening.len() as f32;
        if frac > share {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (lo + hi) / 2.0
}

// spec: CITY-KIT-R026.4
#[cfg(test)]
mod tests {
    use super::*;

    /// cos of twenty degrees: a crack kept within twenty degrees of the
    /// trunk axis holds a cosine of at least this against it.
    const COS_20_DEG: f32 = 0.93_969;

    fn bark(girth_m: f32, crack_share: f32, smooth_species: u8) -> BarkValues {
        BarkValues {
            bark_color: [0x6e, 0x5a, 0x44],
            crack_color: [0x3a, 0x2e, 0x22],
            girth_m,
            crack_share,
            smooth_species,
        }
    }

    /// The three girths of the test, metres, inside the recipe range.
    const GIRTHS: [f32; 3] = [0.2, 1.0, 2.0];

    /// The measured direction of the crack field, as a unit vector: the
    /// dominant axis of the crack field's structure tensor turned by a
    /// right angle -- a crack runs along it. No trigonometry: the
    /// eigenvalue by the quadratic formula, the vector by its definition.
    fn crack_direction(surface: &BarkSurface) -> [f32; 2] {
        let n = surface.size_px as usize;
        let crack = &surface.crack;
        let mut sxx = 0.0f32;
        let mut syy = 0.0f32;
        let mut sxy = 0.0f32;
        for y in 0..n {
            for x in 0..n {
                let i = y * n + x;
                let c = crack[i];
                if c < 0.4 || c > 0.9 {
                    continue; // only the crack flanks carry the direction
                }
                let xr = if x == n - 1 { 0 } else { x + 1 };
                let xl = if x == 0 { n - 1 } else { x - 1 };
                let yd = if y == n - 1 { 0 } else { y + 1 };
                let yu = if y == 0 { n - 1 } else { y - 1 };
                let gx = crack[y * n + xr] - crack[y * n + xl];
                let gy = crack[yd * n + x] - crack[yu * n + x];
                sxx += gx * gx;
                syy += gy * gy;
                sxy += gx * gy;
            }
        }
        let half = (sxx - syy) / 2.0;
        let lambda = (sxx + syy) / 2.0 + (half * half + sxy * sxy).sqrt();
        // The eigenvector of the dominant eigenvalue: the crack normal.
        let mut nx = sxy;
        let mut ny = lambda - sxx;
        if nx * nx + ny * ny < 1e-12 {
            nx = lambda - syy;
            ny = sxy;
        }
        let len = (nx * nx + ny * ny).sqrt().max(1e-9);
        // The crack runs along the normal turned by a right angle.
        [-ny / len, nx / len]
    }

    /// The largest connected component of the crack mask, in texels: a
    /// crack net is one large component, isolated marks are small ones.
    /// Flood fill with a fixed neighbour order and integer arithmetic.
    fn largest_component(surface: &BarkSurface) -> usize {
        let n = surface.size_px as usize;
        let mut seen = vec![false; n * n];
        let mut best = 0usize;
        let mut stack = Vec::with_capacity(n * n);
        for start in 0..n * n {
            if seen[start] || surface.crack[start] <= 0.5 {
                continue;
            }
            let mut size = 0usize;
            seen[start] = true;
            stack.push(start);
            while let Some(i) = stack.pop() {
                size += 1;
                let y = i / n;
                let x = i % n;
                for d in 0..4 {
                    let (yy, xx) = match d {
                        0 => ((y + n - 1) % n, x),
                        1 => ((y + 1) % n, x),
                        2 => (y, (x + n - 1) % n),
                        _ => (y, (x + 1) % n),
                    };
                    let j = yy * n + xx;
                    if !seen[j] && surface.crack[j] > 0.5 {
                        seen[j] = true;
                        stack.push(j);
                    }
                }
            }
            if size > best {
                best = size;
            }
        }
        best
    }

    /// The share of the surface the cracks cover, against the recipe.
    fn crack_share_of(surface: &BarkSurface) -> f32 {
        let mut cracked = 0usize;
        for &c in &surface.crack {
            if c > 0.5 {
                cracked += 1;
            }
        }
        cracked as f32 / surface.crack.len() as f32
    }

    #[test]
    fn cracks_run_along_the_trunk_and_widen_with_girth() {
        // One rough species at three girths.
        let rough: Vec<BarkSurface> = GIRTHS
            .iter()
            .map(|&g| grow(&bark(g, 0.35, 0), 20_261_229, 128, 2.0))
            .collect();

        // The cracks run along the trunk within twenty degrees: the trunk
        // axis is y, and the measured crack direction holds its cosine.
        let measured = crack_direction(&rough[1]);
        let trunk = [0.0f32, 1.0];
        let cos = (measured[0] * trunk[0] + measured[1] * trunk[1]).abs();
        assert!(
            cos >= COS_20_DEG,
            "cracks run along the trunk: cos {cos:.5} against twenty degrees"
        );

        // The width and the depth of the cracks rise with the girth.
        let mean_over_cracked = |s: &BarkSurface, field: &Vec<f32>| -> f32 {
            let mut sum = 0.0f32;
            let mut count = 0usize;
            for i in 0..field.len() {
                if s.crack[i] > 0.5 {
                    sum += field[i];
                    count += 1;
                }
            }
            sum / count.max(1) as f32
        };
        let w0 = mean_over_cracked(&rough[0], &rough[0].crack_width);
        let w1 = mean_over_cracked(&rough[1], &rough[1].crack_width);
        let w2 = mean_over_cracked(&rough[2], &rough[2].crack_width);
        assert!(w0 < w1 && w1 < w2, "cracks widen with the girth: {w0:.4} < {w1:.4} < {w2:.4}");
        let d0 = mean_over_cracked(&rough[0], &rough[0].crack_depth);
        let d1 = mean_over_cracked(&rough[1], &rough[1].crack_depth);
        let d2 = mean_over_cracked(&rough[2], &rough[2].crack_depth);
        assert!(d0 < d1 && d1 < d2, "cracks deepen with the girth: {d0:.4} < {d1:.4} < {d2:.4}");

        // The rough species forms a net: one large connected component.
        let rough_component = largest_component(&rough[1]);
        let texels = 128 * 128;
        assert!(
            rough_component * 50 >= texels,
            "the rough species nets: largest component {rough_component} of {texels}"
        );

        // One smooth species: cross marks and no net.
        let smooth = grow(&bark(1.0, 0.35, 1), 20_261_229, 128, 2.0);
        let marked = smooth.cross_mark.iter().filter(|&&v| v > 0.0).count();
        assert!(marked >= 100, "the smooth species keeps cross marks: {marked} texels");
        let smooth_component = largest_component(&smooth);
        assert!(
            smooth_component * 100 <= texels,
            "the smooth species has no net: largest component {smooth_component} of {texels}"
        );

        // The crack share lies in the range of the recipe.
        for &share in [0.2f32, 0.5].iter() {
            let s = grow(&bark(1.0, share, 0), 20_261_229, 128, 2.0);
            let measured_share = crack_share_of(&s);
            let diff = measured_share - share;
            assert!(
                diff.abs() <= 0.05,
                "crack share {measured_share:.3} lies within the recipe's {share:.2}"
            );
        }
    }
}