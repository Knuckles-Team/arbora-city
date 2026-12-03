// Scalar value noise adapted from Nerthus and FastNoiseSIMD.
// See THIRD_PARTY_NOTICES.md at the repository root.

const X_PRIME: i32 = 1619;
const Y_PRIME: i32 = 31337;
const Z_PRIME: i32 = 6971;
const HASH_MULTIPLIER: i32 = 60493;
const HASH_TO_FLOAT: f32 = 1.0 / 2_147_483_648.0;

fn fade(t: f32) -> f32 {
    let inner = (t * 6.0 - 15.0) * t + 10.0;
    inner * t * t * t
}

fn lerp(a: f32, b: f32, t: f32) -> f32 {
    (b - a) * t + a
}

fn val_coord(seed: i32, x: i32, y: i32, z: i32) -> f32 {
    let value = seed ^ x ^ y ^ z;
    value
        .wrapping_mul(value)
        .wrapping_mul(HASH_MULTIPLIER)
        .wrapping_mul(value) as f32
        * HASH_TO_FLOAT
}

pub(crate) fn value(seed: i32, [x, y, z]: [f32; 3]) -> f32 {
    let xs = x.floor();
    let ys = y.floor();
    let zs = z.floor();
    let x0 = (xs as i32).wrapping_mul(X_PRIME);
    let y0 = (ys as i32).wrapping_mul(Y_PRIME);
    let z0 = (zs as i32).wrapping_mul(Z_PRIME);
    let x1 = x0.wrapping_add(X_PRIME);
    let y1 = y0.wrapping_add(Y_PRIME);
    let z1 = z0.wrapping_add(Z_PRIME);

    let tx = fade(x - xs);
    let ty = fade(y - ys);
    let tz = fade(z - zs);
    let a = lerp(val_coord(seed, x0, y0, z0), val_coord(seed, x1, y0, z0), tx);
    let b = lerp(val_coord(seed, x0, y1, z0), val_coord(seed, x1, y1, z0), tx);
    let c = lerp(val_coord(seed, x0, y0, z1), val_coord(seed, x1, y0, z1), tx);
    let d = lerp(val_coord(seed, x0, y1, z1), val_coord(seed, x1, y1, z1), tx);
    lerp(lerp(a, b, ty), lerp(c, d, ty), tz)
}
