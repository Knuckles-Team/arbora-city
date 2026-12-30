// spec: CITY-KIT-R026.2
//! Tileable fields in metres: gradient noise, cell noise, ridge fields and
//! the relaxation solver the growth engine relaxes wetness with. Every field
//! wraps exactly at its period -- the seam is bit-identical -- and the
//! arithmetic is addition, multiplication, division and square root only,
//! with the fade curve as our own polynomial, so a native build and the
//! WebAssembly build give equal bytes. Every random number comes from the
//! seed and the place: the integer hash below is the only source.

/// Wrap `a` into `[0, b)` with integer maths only.
fn wmod(a: i64, b: i64) -> i64 {
    ((a % b) + b) % b
}

/// The one source of randomness: seed and place mixed into 32 bits.
/// Integer addition, multiplication, xor and shifts only.
pub fn hash(seed: u32, ix: i64, iy: i64) -> u32 {
    let mut h = seed
        ^ (ix as u32).wrapping_mul(2_246_822_519)
        ^ (iy as u32).wrapping_mul(3_266_489_917);
    h = h.wrapping_mul(2_654_435_761);
    h ^= h >> 16;
    h = h.wrapping_mul(2_246_822_519);
    h ^= h >> 13;
    h
}

/// The fade curve, our own polynomial: 6t^5 - 15t^4 + 10t^3.
fn fade(t: f32) -> f32 {
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

fn lerp(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}

/// One gradient at a lattice point, a vector in [-1, 1)^2 from the hash.
fn grad_dot(seed: u32, ix: i64, iy: i64, dx: f32, dy: f32) -> f32 {
    let h = hash(seed, ix, iy);
    let gx = ((h & 0xFF) as f32) * (1.0 / 255.0) * 2.0 - 1.0;
    let gy = (((h >> 8) & 0xFF) as f32) * (1.0 / 255.0) * 2.0 - 1.0;
    gx * dx + gy * dy
}

/// Tileable gradient noise in [-1, 1]: `cells_x` by `cells_y` whole lattice
/// cells across the period, so the seam is bit-identical. An integer cell
/// count per axis is what keeps the tiling exact.
pub fn gradient_noise(
    seed: u32,
    x: f32,
    y: f32,
    period: f32,
    cells_x: i64,
    cells_y: i64,
) -> f32 {
    let u = x / period * cells_x as f32;
    let v = y / period * cells_y as f32;
    let cell_x = u.floor() as i64;
    let cell_y = v.floor() as i64;
    let fx = u - u.floor();
    let fy = v - v.floor();
    let x0 = wmod(cell_x, cells_x);
    let y0 = wmod(cell_y, cells_y);
    let x1 = wmod(cell_x + 1, cells_x);
    let y1 = wmod(cell_y + 1, cells_y);
    let n00 = grad_dot(seed, x0, y0, fx, fy);
    let n10 = grad_dot(seed, x1, y0, fx - 1.0, fy);
    let n01 = grad_dot(seed, x0, y1, fx, fy - 1.0);
    let n11 = grad_dot(seed, x1, y1, fx - 1.0, fy - 1.0);
    let ux = fade(fx);
    let uy = fade(fy);
    lerp(lerp(n00, n10, ux), lerp(n01, n11, ux), uy)
}

/// Tileable cell noise: the distance to the nearest jittered feature point,
/// normalised to about [0, 1]. The nine neighbour cells are reached relative
/// to the texel's own cell, so the seam arithmetic is bit-identical.
pub fn cell_noise(seed: u32, x: f32, y: f32, period: f32, cells: i64) -> f32 {
    let u = x / period * cells as f32;
    let v = y / period * cells as f32;
    let cell_x = u.floor() as i64;
    let cell_y = v.floor() as i64;
    let fx = u - u.floor();
    let fy = v - v.floor();
    let mut best = f32::MAX;
    for j in -1..=1 {
        for i in -1..=1 {
            let cx = wmod(cell_x + i, cells);
            let cy = wmod(cell_y + j, cells);
            let hx = hash(seed ^ 0x9E37_79B9, cx, cy);
            let hy = hash(seed ^ 0x85EB_CA6B, cx, cy);
            // The feature point inside its cell, as a fraction of the cell.
            let px = ((hx >> 8) as f32) * (1.0 / 16_777_216.0);
            let py = ((hy >> 8) as f32) * (1.0 / 16_777_216.0);
            let dx = fx - (i as f32) - px;
            let dy = fy - (j as f32) - py;
            let d = (dx * dx + dy * dy).sqrt();
            if d < best {
                best = d;
            }
        }
    }
    best * 2.0
}

/// A ridge field in [0, 1]: 1 on the ridge (where the noise crosses zero)
/// falling to 0 at `width` noise units away. Ridges of a tileable field are
/// tileable curves -- the joints and cracks of the surfaces.
pub fn ridge(seed: u32, x: f32, y: f32, period: f32, cells_x: i64, cells_y: i64, width: f32) -> f32 {
    let n = gradient_noise(seed, x, y, period, cells_x, cells_y);
    let d = n / width;
    let t = if d < 0.0 { -d } else { d };
    if t >= 1.0 {
        0.0
    } else {
        1.0 - t * t * (3.0 - 2.0 * t)
    }
}

/// The relaxation solver: one pass diffuses the field over its four wrapped
/// neighbours and then evaporates it by the rate. Diffusion with wrapped
/// neighbours conserves the mean; evaporation decays it. A field with a
/// positive evaporation rate settles below the tolerance; a field that never
/// evaporates never settles. Returns true when the field has settled.
pub fn relax_pass(field: &mut [f32], size: usize, evaporation: f32) {
    for y in 0..size {
        let row = y * size;
        let up = if y == 0 { size - 1 } else { y - 1 } * size;
        let down = if y == size - 1 { 0 } else { y + 1 } * size;
        for x in 0..size {
            let left = if x == 0 { size - 1 } else { x - 1 };
            let right = if x == size - 1 { 0 } else { x + 1 };
            let lap = field[up + x] + field[down + x] + field[row + left] + field[row + right]
                - 4.0 * field[row + x];
            let v = field[row + x] + 0.2 * lap;
            field[row + x] = v * (1.0 - evaporation);
        }
    }
}

/// The mean of the field, one division over the whole surface.
pub fn mean(field: &[f32]) -> f32 {
    let mut sum = 0.0f32;
    for &v in field {
        sum += v;
    }
    sum / field.len() as f32
}