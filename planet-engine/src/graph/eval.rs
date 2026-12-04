// spec: CITY-PLANET-R015.3
//! A scalar evaluator for the decoded graph.
//!
//! Every node follows the formula of FastNoise2 1.1.1 on its scalar feature set: plain `f32`
//! arithmetic in the same order, no fused multiply-add, no SIMD instruction and no thread. The
//! graph is sampled in three dimensions only.

use super::decode::{
    FREQUENCY, RANGE_MIN, RANGE_SCALE, ROTATE_MATRIX, SMOOTH_RECIPROCAL, STEP_RECIPROCAL,
};
use super::model::{Hybrid, Node, NodeGraph, NodeKind, Params};

const PRIME_X: i32 = 0xF797_C5C7_u32 as i32;
const PRIME_Y: i32 = 0x6C06_0C89;
const PRIME_Z: i32 = 0x465F_D04F;
const HASH_MULTIPLIER: i32 = 0xB7E0_A5F5_u32 as i32;
const VALUE_BOUNDS: f32 = 2_147_483_648.0;
const FLT_MIN: f32 = f32::MIN_POSITIVE;
const CELLULAR_JITTER_3D: f32 = 0.396144;

impl Params {
    fn float(&self, index: usize) -> f32 {
        f32::from_bits(self.vars[index])
    }

    fn int(&self, index: usize) -> i32 {
        self.vars[index] as i32
    }
}

type Point = [f32; 3];

// `std::min` and `std::max` of the reference, which differ from `f32::min` only on NaN.
fn min(a: f32, b: f32) -> f32 {
    if b < a { b } else { a }
}

fn max(a: f32, b: f32) -> f32 {
    if a < b { b } else { a }
}

/// `FS::Exp` of the pinned library on a scalar register (a polynomial, not `expf`).
fn fs_exp(a: f32) -> f32 {
    let mut value = min(a, 88.376_26);
    value = max(value, -88.376_26);
    let mut fx = value * std::f32::consts::LOG2_E;
    fx += 0.5;
    let floor = fx.floor();
    fx = if floor > fx { floor - 1.0 } else { floor };
    value -= fx * 0.693_359_4;
    value -= fx * -2.121_944_4e-4;
    let mut y = 1.987_569_1e-4_f32;
    for coefficient in [
        1.398_199_9e-3_f32,
        8.333_452e-3,
        4.166_579_6e-2,
        1.666_666_5e-1,
        5.000_000_1e-1,
    ] {
        y *= value;
        y += coefficient;
    }
    y *= value * value;
    y += value + 1.0;
    let pow2n = f32::from_bits((((convert(fx)) + 0x7f) << 23) as u32);
    y * pow2n
}

/// `FS::Log` of the pinned library on a scalar register.
fn fs_log(a: f32) -> f32 {
    let valid = a > 0.0;
    let mut value = max(a, f32::from_bits(0x0080_0000));
    let i = (value.to_bits() >> 23) as i32;
    value = f32::from_bits((value.to_bits() & !0x7f80_0000) | 0.5_f32.to_bits());
    let mut e = (i - 0x7f) as f32;
    e += 1.0;
    if value < 0.707_106_77 {
        value += value;
        e -= 1.0;
    }
    value -= 1.0;
    let mut y = 7.037_683_6e-2_f32;
    for coefficient in [
        -1.151_461_1e-1_f32,
        1.167_699_9e-1,
        -1.242_014_1e-1,
        1.424_932_3e-1,
        -1.666_805_8e-1,
        2.000_071_5e-1,
        -2.499_999_4e-1,
        3.333_333_1e-1,
    ] {
        y *= value;
        y += coefficient;
    }
    y *= value;
    let xx = value * value;
    y *= xx;
    y *= e * -2.121_944_4e-4;
    y -= xx * 0.5;
    value += y;
    value += e * 0.693_359_4;
    if valid { value } else { 0.0 }
}

fn fs_pow(value: f32, power: f32) -> f32 {
    fs_exp(power * fs_log(value))
}

fn lerp(a: f32, b: f32, t: f32) -> f32 {
    t * (b - a) + a
}

fn hermite(t: f32) -> f32 {
    t * t * (3.0 - t * 2.0)
}

fn quintic(t: f32) -> f32 {
    t * t * t * (t * (t * 6.0 + -15.0) + 10.0)
}

/// The reference rounds a float to an integer to nearest, ties to even.
fn convert(value: f32) -> i32 {
    value.round_ties_even() as i32
}

fn flip(value: f32, negative: bool) -> f32 {
    if negative { -value } else { value }
}

fn hash(seed: i32, a: i32, b: i32, c: i32) -> i32 {
    let mut value = seed ^ (a ^ b ^ c);
    value = value.wrapping_mul(HASH_MULTIPLIER);
    (value >> 15) ^ value
}

fn hash_hb(seed: i32, a: i32, b: i32, c: i32) -> i32 {
    (seed ^ (a ^ b ^ c)).wrapping_mul(HASH_MULTIPLIER)
}

fn value_coord(seed: i32, a: i32, b: i32, c: i32) -> f32 {
    let hash = seed ^ (a ^ b ^ c);
    hash.wrapping_mul(hash.wrapping_mul(HASH_MULTIPLIER)) as f32
}

fn gradient_dot(hash: i32, x: f32, y: f32, z: f32) -> f32 {
    let masked = hash & 13;
    let u = if masked > 7 { y } else { x };
    let mut v = if masked == 12 { x } else { z };
    if masked < 2 {
        v = y;
    }
    let u = flip(u, hash & 1 != 0);
    let v = flip(v, (hash >> 1) & 1 != 0);
    u + v
}

fn scale_output(params: &Params, value: f32, native_min: f32, native_max: f32) -> f32 {
    (1.0 / (native_max - native_min) * params.derived[RANGE_SCALE]) * (value - native_min)
        + params.derived[RANGE_MIN]
}

struct Context<'a> {
    nodes: &'a [Node],
}

impl Context<'_> {
    fn hybrid(&self, hybrid: Hybrid, seed: i32, p: Point) -> f32 {
        match hybrid {
            Hybrid::Const(value) => value,
            Hybrid::Node(index) => self.eval_node(usize::from(index), seed, p),
        }
    }

    fn source(&self, params: &Params, slot: usize, seed: i32, p: Point) -> f32 {
        self.eval_node(usize::from(params.sources[slot]), seed, p)
    }

    fn eval_node(&self, index: usize, seed: i32, p: Point) -> f32 {
        let node = &self.nodes[index];
        let params = &node.params;
        let [x, y, z] = p;
        match node.kind {
            NodeKind::Constant => params.float(0),
            NodeKind::Value => value_noise(params, seed, p),
            NodeKind::Perlin => perlin(params, seed, p),
            NodeKind::Simplex => simplex(params, seed, p),
            NodeKind::SuperSimplex => super_simplex(params, seed, p),
            NodeKind::CellularValue => self.cellular_value(params, seed, p),
            NodeKind::CellularDistance => self.cellular_distance(params, seed, p),
            NodeKind::FractalFBm => self.fractal(params, seed, p, false),
            NodeKind::FractalRidged => self.fractal(params, seed, p, true),
            NodeKind::PingPong => {
                let strength = self.hybrid(params.hybrids[0], seed, p);
                let mut t = self.source(params, 0, seed, p) * strength;
                t -= (t * 0.5).floor() * 2.0;
                if t < 1.0 { t } else { 2.0 - t }
            }
            NodeKind::DomainScale => {
                let scale = params.float(0);
                self.source(params, 0, seed, [x * scale, y * scale, z * scale])
            }
            NodeKind::DomainOffset => {
                let mut offset = p;
                for (axis, slot) in offset.iter_mut().enumerate() {
                    *slot += self.hybrid(params.hybrids[axis], seed, p);
                }
                self.source(params, 0, seed, offset)
            }
            NodeKind::DomainRotate => {
                let m = &params.derived[ROTATE_MATRIX..ROTATE_MATRIX + 9];
                let rotated = [
                    x * m[0] + (y * m[1] + z * m[2]),
                    x * m[3] + (y * m[4] + z * m[5]),
                    x * m[6] + (y * m[7] + z * m[8]),
                ];
                self.source(params, 0, seed, rotated)
            }
            NodeKind::DomainAxisScale => self.source(
                params,
                0,
                seed,
                [
                    x * params.float(0),
                    y * params.float(1),
                    z * params.float(2),
                ],
            ),
            NodeKind::DomainWarpGradient => {
                let source_seed = seed;
                let seed = seed.wrapping_add(params.int(1));
                let amplitude = self.hybrid(params.hybrids[0], source_seed, p);
                let frequency = params.derived[FREQUENCY];
                let mut warped = p;
                warp_gradient(
                    params,
                    seed,
                    amplitude,
                    [x * frequency, y * frequency, z * frequency],
                    &mut warped,
                );
                self.source(params, 0, source_seed, warped)
            }
            NodeKind::DomainWarpFractalProgressive => self.warp_fractal(params, seed, p, true),
            NodeKind::DomainWarpFractalIndependent => self.warp_fractal(params, seed, p, false),
            NodeKind::Add => {
                self.source(params, 0, seed, p) + self.hybrid(params.hybrids[0], seed, p)
            }
            NodeKind::Subtract => {
                self.hybrid(params.hybrids[0], seed, p) - self.hybrid(params.hybrids[1], seed, p)
            }
            NodeKind::Multiply => {
                self.source(params, 0, seed, p) * self.hybrid(params.hybrids[0], seed, p)
            }
            NodeKind::Divide => {
                self.hybrid(params.hybrids[0], seed, p) / self.hybrid(params.hybrids[1], seed, p)
            }
            NodeKind::Min => min(
                self.source(params, 0, seed, p),
                self.hybrid(params.hybrids[0], seed, p),
            ),
            NodeKind::Max => max(
                self.source(params, 0, seed, p),
                self.hybrid(params.hybrids[0], seed, p),
            ),
            NodeKind::MinSmooth => {
                let a = self.source(params, 0, seed, p);
                let b = self.hybrid(params.hybrids[0], seed, p);
                let smoothness = max(FLT_MIN, self.hybrid(params.hybrids[1], seed, p).abs());
                smooth_min(a, b, smoothness)
            }
            NodeKind::MaxSmooth => {
                let a = -self.source(params, 0, seed, p);
                let b = -self.hybrid(params.hybrids[0], seed, p);
                let smoothness = max(FLT_MIN, self.hybrid(params.hybrids[1], seed, p).abs());
                -smooth_min(a, b, smoothness)
            }
            NodeKind::Abs => self.source(params, 0, seed, p).abs(),
            NodeKind::Fade => self.fade(params, seed, p),
            NodeKind::Remap => {
                let source = self.source(params, 0, seed, p);
                let from_min = self.hybrid(params.hybrids[0], seed, p);
                let from_max = self.hybrid(params.hybrids[1], seed, p);
                let to_min = self.hybrid(params.hybrids[2], seed, p);
                let to_max = self.hybrid(params.hybrids[3], seed, p);
                let mut result =
                    to_min + ((source - from_min) / (from_max - from_min) * (to_max - to_min));
                if params.vars[0] == 1 {
                    result = max(result, to_min);
                    result = min(result, to_max);
                }
                result
            }
            NodeKind::Terrace => self.terrace(params, seed, p),
        }
    }

    fn fade(&self, params: &Params, seed: i32, p: Point) -> f32 {
        let mut fade = self.hybrid(params.hybrids[0], seed, p);
        let fade_min = self.hybrid(params.hybrids[1], seed, p);
        let fade_max = self.hybrid(params.hybrids[2], seed, p);
        let range = fade_max - fade_min;
        fade = (fade - fade_min) / range;
        fade = max(0.0, min(1.0, fade));
        fade = match params.vars[0] {
            1 => hermite(fade),
            2 => quintic(fade),
            _ => fade,
        };
        if range == 0.0 {
            fade = 0.5;
        }
        lerp(
            self.source(params, 0, seed, p),
            self.source(params, 1, seed, p),
            fade,
        )
    }

    fn terrace(&self, params: &Params, seed: i32, p: Point) -> f32 {
        let mut source = self.source(params, 0, seed, p);
        source *= params.float(0);
        let mut rounded = source.round_ties_even();
        let smooth = |diff: f32, reciprocal: f32| {
            let sign = diff < 0.0;
            let mut diff = (0.5 - diff.abs()) * reciprocal;
            diff = min(diff, 0.5);
            if sign { 0.5 - diff } else { diff - 0.5 }
        };
        match params.hybrids[0] {
            Hybrid::Node(index) => {
                let smoothness = self.eval_node(usize::from(index), seed, p);
                if smoothness != 0.0 {
                    rounded += smooth(rounded - source, 1.0 + 1.0 / smoothness);
                }
            }
            Hybrid::Const(smoothness) => {
                if smoothness != 0.0 {
                    rounded += smooth(rounded - source, params.derived[SMOOTH_RECIPROCAL]);
                }
            }
        }
        rounded * params.derived[STEP_RECIPROCAL]
    }

    fn fractal(&self, params: &Params, seed: i32, p: Point, ridged: bool) -> f32 {
        let octaves = params.int(0);
        let lacunarity = params.float(1);
        let gain = self.hybrid(params.hybrids[0], seed, p);
        let weighted = self.hybrid(params.hybrids[1], seed, p);
        let mut position = p;
        let mut seed = seed;
        let mut amplitude = 1.0f32;
        let mut noise = self.source(params, 0, seed, position);
        if ridged {
            noise = noise.abs();
        }
        let term = |noise: f32, amplitude: f32| {
            if ridged {
                (noise * -2.0 + 1.0) * amplitude
            } else {
                noise * amplitude
            }
        };
        let mut sum = term(noise, amplitude);
        for _ in 1..octaves {
            seed = seed.wrapping_add(1);
            amplitude *= if ridged {
                lerp(1.0, 1.0 - noise, weighted)
            } else {
                lerp(1.0, (noise + 1.0) * 0.5, weighted)
            };
            amplitude *= gain;
            for axis in &mut position {
                *axis *= lacunarity;
            }
            noise = self.source(params, 0, seed, position);
            if ridged {
                noise = noise.abs();
            }
            sum += term(noise, amplitude);
        }
        sum
    }

    fn warp_fractal(&self, params: &Params, seed: i32, p: Point, progressive: bool) -> f32 {
        let warp_node = &self.nodes[usize::from(params.sources[0])];
        let warp = &warp_node.params;
        let mut amplitude = self.hybrid(warp.hybrids[0], seed, p);
        let weighted = self.hybrid(params.hybrids[1], seed, p);
        let mut frequency = warp.derived[FREQUENCY];
        let mut seed_inc = seed;
        let gain = self.hybrid(params.hybrids[0], seed, p);
        let lacunarity = params.float(1);
        let mut warped = p;
        // The progressive form samples the warp field where the point has been moved to; the
        // independent form samples it at the original point.
        let field = |warped: Point| if progressive { warped } else { p };
        let scaled = |point: Point, frequency: f32| {
            [
                point[0] * frequency,
                point[1] * frequency,
                point[2] * frequency,
            ]
        };
        let mut strength = warp_gradient(
            warp,
            seed_inc,
            amplitude,
            scaled(field(warped), frequency),
            &mut warped,
        );
        for _ in 1..params.int(0) {
            strength = strength.sqrt();
            seed_inc = seed_inc.wrapping_add(1);
            frequency *= lacunarity;
            amplitude *= lerp(1.0, 1.0 - strength, weighted);
            amplitude *= gain;
            strength = warp_gradient(
                warp,
                seed_inc,
                amplitude,
                scaled(field(warped), frequency),
                &mut warped,
            );
        }
        self.source(warp, 0, seed, warped)
    }

    fn distance(&self, params: &Params, source_seed: i32, d: Point) -> f32 {
        let [x, y, z] = d;
        match params.int(4) {
            2 => x.abs() + (y.abs() + z.abs()),
            3 => {
                let mut both = x * x + x.abs();
                both += y * y + y.abs();
                both += z * z + z.abs();
                both
            }
            4 => {
                let mut longest = x.abs();
                longest = max(y.abs(), longest);
                max(z.abs(), longest)
            }
            5 => {
                let power = self.hybrid(params.hybrids[0], source_seed, d);
                fs_pow(
                    fs_pow(x.abs(), power) + (fs_pow(y.abs(), power) + fs_pow(z.abs(), power)),
                    1.0 / power,
                )
            }
            // Euclidean without the square root, and the squared distance.
            _ => {
                let mut squared = x * x;
                squared = y * y + squared;
                z * z + squared
            }
        }
    }

    fn cellular_value(&self, params: &Params, seed: i32, p: Point) -> f32 {
        let source_seed = seed;
        let seed = seed.wrapping_add(params.int(1));
        let jitter = CELLULAR_JITTER_3D * self.hybrid(params.hybrids[1], source_seed, p);
        let size_active = !matches!(params.hybrids[2], Hybrid::Const(value) if value == 0.0);
        let size_jitter = if size_active {
            self.hybrid(params.hybrids[2], source_seed, p) * (-1.0 / 65535.0)
        } else {
            0.0
        };
        let frequency = params.derived[FREQUENCY];
        let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
        let value_index = params.int(5) as usize;
        let mut distances = [f32::INFINITY; 4];
        let mut hashes = [0i32; 4];
        let xc = convert(x) - 1;
        let yc_base = convert(y) - 1;
        let zc_base = convert(z) - 1;
        let xcf_base = xc as f32 - x;
        let ycf_base = yc_base as f32 - y;
        let zcf_base = zc_base as f32 - z;
        let mut xc = xc.wrapping_mul(PRIME_X);
        let yc_base = yc_base.wrapping_mul(PRIME_Y);
        let zc_base = zc_base.wrapping_mul(PRIME_Z);
        let mut xcf = xcf_base;
        for _ in 0..3 {
            let mut ycf = ycf_base;
            let mut yc = yc_base;
            for _ in 0..3 {
                let mut zcf = zcf_base;
                let mut zc = zc_base;
                for _ in 0..3 {
                    let cell_hash = hash_hb(seed, xc, yc, zc);
                    let mut xd = (cell_hash & 0x3ff) as f32 - 511.5;
                    let mut yd = ((cell_hash >> 11) & 0x3ff) as f32 - 511.5;
                    let mut zd = ((cell_hash as u32) >> 22) as f32 - 511.5;
                    let inverse = jitter * (1.0 / (xd * xd + (yd * yd + zd * zd)).sqrt());
                    xd = xd * inverse + xcf;
                    yd = yd * inverse + ycf;
                    zd = zd * inverse + zcf;
                    let mut new_distance = self.distance(params, source_seed, [xd, yd, zd]);
                    if size_active {
                        let distance_jitter = (cell_hash & 0xffff) as f32;
                        new_distance *= 1.0 - size_jitter * distance_jitter;
                    }
                    let mut new_hash = cell_hash;
                    for slot in 0..=value_index {
                        let closer = new_distance < distances[slot];
                        let (previous_distance, previous_hash) = (distances[slot], hashes[slot]);
                        if closer {
                            distances[slot] = new_distance;
                            hashes[slot] = new_hash;
                            new_distance = previous_distance;
                            new_hash = previous_hash;
                        }
                    }
                    zcf += 1.0;
                    zc = zc.wrapping_add(PRIME_Z);
                }
                ycf += 1.0;
                yc = yc.wrapping_add(PRIME_Y);
            }
            xcf += 1.0;
            xc = xc.wrapping_add(PRIME_X);
        }
        scale_output(
            params,
            hashes[value_index] as f32,
            -VALUE_BOUNDS,
            VALUE_BOUNDS,
        )
    }

    fn cellular_distance(&self, params: &Params, seed: i32, p: Point) -> f32 {
        let source_seed = seed;
        let seed = seed.wrapping_add(params.int(1));
        let jitter = CELLULAR_JITTER_3D * self.hybrid(params.hybrids[1], source_seed, p);
        let size_active = !matches!(params.hybrids[2], Hybrid::Const(value) if value == 0.0);
        let size_jitter = if size_active {
            self.hybrid(params.hybrids[2], source_seed, p) * (-1.0 / 65535.0)
        } else {
            0.0
        };
        let frequency = params.derived[FREQUENCY];
        let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
        let mut distances = [f32::INFINITY; 4];
        let xc = convert(x) - 1;
        let yc_base = convert(y) - 1;
        let zc_base = convert(z) - 1;
        let mut xcf = xc as f32;
        let ycf_base = yc_base as f32;
        let zcf_base = zc_base as f32;
        let mut xc = xc.wrapping_mul(PRIME_X);
        let yc_base = yc_base.wrapping_mul(PRIME_Y);
        let zc_base = zc_base.wrapping_mul(PRIME_Z);
        for _ in 0..3 {
            let x_offset = xcf - x;
            let mut ycf = ycf_base;
            let mut yc = yc_base;
            for _ in 0..3 {
                let y_offset = ycf - y;
                let mut zcf = zcf_base;
                let mut zc = zc_base;
                for _ in 0..3 {
                    let cell_hash = hash_hb(seed, xc, yc, zc);
                    let mut xd = (cell_hash & 0x3ff) as f32 - 511.5;
                    let mut yd = ((cell_hash >> 11) & 0x3ff) as f32 - 511.5;
                    let mut zd = ((cell_hash as u32) >> 22) as f32 - 511.5;
                    let inverse = jitter * (1.0 / (xd * xd + (yd * yd + zd * zd)).sqrt());
                    xd = xd * inverse + x_offset;
                    yd = yd * inverse + y_offset;
                    zd = zd * inverse + (zcf - z);
                    let mut new_distance = self.distance(params, source_seed, [xd, yd, zd]);
                    if size_active {
                        let distance_jitter = (cell_hash & 0xffff) as f32;
                        new_distance *= 1.0 - size_jitter * distance_jitter;
                    }
                    for slot in (1..4).rev() {
                        distances[slot] =
                            max(min(distances[slot], new_distance), distances[slot - 1]);
                    }
                    distances[0] = min(distances[0], new_distance);
                    zcf += 1.0;
                    zc = zc.wrapping_add(PRIME_Z);
                }
                ycf += 1.0;
                yc = yc.wrapping_add(PRIME_Y);
            }
            xcf += 1.0;
            xc = xc.wrapping_add(PRIME_X);
        }
        let first = params.int(5) as usize;
        let second = params.int(6) as usize;
        if params.int(4) == 0 {
            distances[first] *= 1.0 / distances[first].sqrt();
            distances[second] *= 1.0 / distances[second].sqrt();
        }
        let mut longest = 1.0 + CELLULAR_JITTER_3D;
        longest *= longest;
        let (a, b) = (distances[first], distances[second]);
        match params.int(7) {
            1 => scale_output(params, a + b, 0.0, longest * 2.0),
            2 => scale_output(params, (a - b).abs(), 0.0, longest),
            3 => scale_output(params, a * b, 0.0, longest * longest),
            4 => scale_output(params, a * (1.0 / b), 0.0, longest),
            _ => scale_output(params, a, 0.0, longest),
        }
    }
}

fn smooth_min(a: f32, b: f32, smoothness: f32) -> f32 {
    let mut h = max(smoothness - (a - b).abs(), 0.0);
    h *= 1.0 / smoothness;
    min(a, b) - (1.0 / 6.0 * (h * h * h * smoothness))
}

fn value_noise(params: &Params, seed: i32, p: Point) -> f32 {
    let seed = seed.wrapping_add(params.int(1));
    let frequency = params.derived[FREQUENCY];
    let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
    let (xs, ys, zs) = (x.floor(), y.floor(), z.floor());
    let x0 = convert(xs).wrapping_mul(PRIME_X);
    let y0 = convert(ys).wrapping_mul(PRIME_Y);
    let z0 = convert(zs).wrapping_mul(PRIME_Z);
    let x1 = x0.wrapping_add(PRIME_X);
    let y1 = y0.wrapping_add(PRIME_Y);
    let z1 = z0.wrapping_add(PRIME_Z);
    let xs = hermite(x - xs);
    let ys = hermite(y - ys);
    let zs = hermite(z - zs);
    let layer = |zc: i32| {
        lerp(
            lerp(
                value_coord(seed, x0, y0, zc),
                value_coord(seed, x1, y0, zc),
                xs,
            ),
            lerp(
                value_coord(seed, x0, y1, zc),
                value_coord(seed, x1, y1, zc),
                xs,
            ),
            ys,
        )
    };
    let value = lerp(layer(z0), layer(z1), zs);
    scale_output(params, value, -VALUE_BOUNDS, VALUE_BOUNDS)
}

fn perlin(params: &Params, seed: i32, p: Point) -> f32 {
    let seed = seed.wrapping_add(params.int(1));
    let frequency = params.derived[FREQUENCY];
    let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
    let (xs, ys, zs) = (x.floor(), y.floor(), z.floor());
    let x0 = convert(xs).wrapping_mul(PRIME_X);
    let y0 = convert(ys).wrapping_mul(PRIME_Y);
    let z0 = convert(zs).wrapping_mul(PRIME_Z);
    let x1 = x0.wrapping_add(PRIME_X);
    let y1 = y0.wrapping_add(PRIME_Y);
    let z1 = z0.wrapping_add(PRIME_Z);
    let xf0 = x - xs;
    let yf0 = y - ys;
    let zf0 = z - zs;
    let xf1 = xf0 - 1.0;
    let yf1 = yf0 - 1.0;
    let zf1 = zf0 - 1.0;
    let xs = quintic(xf0);
    let ys = quintic(yf0);
    let zs = quintic(zf0);
    let layer = |zc: i32, zf: f32| {
        lerp(
            lerp(
                gradient_dot(hash(seed, x0, y0, zc), xf0, yf0, zf),
                gradient_dot(hash(seed, x1, y0, zc), xf1, yf0, zf),
                xs,
            ),
            lerp(
                gradient_dot(hash(seed, x0, y1, zc), xf0, yf1, zf),
                gradient_dot(hash(seed, x1, y1, zc), xf1, yf1, zf),
                xs,
            ),
            ys,
        )
    };
    let value = lerp(layer(z0, zf0), layer(z1, zf1), zs);
    let bounding = 1.0363423824310302734375_f32;
    scale_output(params, value, -bounding, bounding)
}

fn simplex(params: &Params, seed: i32, p: Point) -> f32 {
    let seed = seed.wrapping_add(params.int(1));
    let frequency = params.derived[FREQUENCY];
    let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
    let skew = (1.0f64 / 3.0) as f32;
    let reflect_unskew = -0.5f32;
    let falloff_radius_squared = 0.6f64 as f32;

    let skew_delta = skew * (x + y + z);
    let (x_skewed, y_skewed, z_skewed) = (x + skew_delta, y + skew_delta, z + skew_delta);
    let (x_base, y_base, z_base) = (x_skewed.floor(), y_skewed.floor(), z_skewed.floor());
    let (dx_skewed, dy_skewed, dz_skewed) =
        (x_skewed - x_base, y_skewed - y_base, z_skewed - z_base);

    let x_primed = convert(x_base).wrapping_mul(PRIME_X);
    let y_primed = convert(y_base).wrapping_mul(PRIME_Y);
    let z_primed = convert(z_base).wrapping_mul(PRIME_Z);

    let x_ge_y = dx_skewed >= dy_skewed;
    let y_ge_z = dy_skewed >= dz_skewed;
    let x_ge_z = dx_skewed >= dz_skewed;

    let unskew_delta = reflect_unskew * (dx_skewed + dy_skewed + dz_skewed);
    let (dx0, dy0, dz0) = (
        dx_skewed + unskew_delta,
        dy_skewed + unskew_delta,
        dz_skewed + unskew_delta,
    );

    let mask_x1 = x_ge_y & x_ge_z;
    let mask_y1 = y_ge_z & !x_ge_y;
    let mask_z1 = x_ge_z | y_ge_z;
    let not_mask_x2 = x_ge_y | x_ge_z;
    let not_mask_y2 = x_ge_y & !y_ge_z;
    let not_mask_z2 = x_ge_z & y_ge_z;

    let third = reflect_unskew * 3.0 + 1.0;
    let (dx3, dy3, dz3) = (dx0 - third, dy0 - third, dz0 - third);
    let dx1 = if mask_x1 { dx3 - 1.0 } else { dx3 };
    let dy1 = if mask_y1 { dy3 - 1.0 } else { dy3 };
    let dz1 = if !mask_z1 { dz3 - 1.0 } else { dz3 };
    let dx2 = if !not_mask_x2 { dx0 + 1.0 } else { dx0 };
    let dy2 = if not_mask_y2 { dy0 + 1.0 } else { dy0 };
    let dz2 = if not_mask_z2 { dz0 + 1.0 } else { dz0 };

    let falloff = |dx: f32, dy: f32, dz: f32| falloff_radius_squared - dx * dx - dy * dy - dz * dz;
    let mut falloff0 = falloff(dx0, dy0, dz0);
    let mut falloff1 = falloff(dx1, dy1, dz1);
    let mut falloff2 = falloff(dx2, dy2, dz2);
    let mut falloff3 = falloff0 - (unskew_delta + (3.0f64 / 4.0) as f32);
    for value in [&mut falloff0, &mut falloff1, &mut falloff2, &mut falloff3] {
        *value = max(*value, 0.0);
        *value *= *value;
        *value *= *value;
    }

    let gradient0 = gradient_dot(hash(seed, x_primed, y_primed, z_primed), dx0, dy0, dz0);
    let gradient1 = gradient_dot(
        hash(
            seed,
            if mask_x1 {
                x_primed.wrapping_add(PRIME_X)
            } else {
                x_primed
            },
            if mask_y1 {
                y_primed.wrapping_add(PRIME_Y)
            } else {
                y_primed
            },
            if !mask_z1 {
                z_primed.wrapping_add(PRIME_Z)
            } else {
                z_primed
            },
        ),
        dx1,
        dy1,
        dz1,
    );
    let gradient2 = gradient_dot(
        hash(
            seed,
            if not_mask_x2 {
                x_primed.wrapping_add(PRIME_X)
            } else {
                x_primed
            },
            if !not_mask_y2 {
                y_primed.wrapping_add(PRIME_Y)
            } else {
                y_primed
            },
            if !not_mask_z2 {
                z_primed.wrapping_add(PRIME_Z)
            } else {
                z_primed
            },
        ),
        dx2,
        dy2,
        dz2,
    );
    let gradient3 = gradient_dot(
        hash(
            seed,
            x_primed.wrapping_add(PRIME_X),
            y_primed.wrapping_add(PRIME_Y),
            z_primed.wrapping_add(PRIME_Z),
        ),
        dx3,
        dy3,
        dz3,
    );
    let value = gradient3 * falloff3
        + (gradient2 * falloff2 + (gradient1 * falloff1 + gradient0 * falloff0));
    let bounding = 0.030586399137973785400390625_f32;
    scale_output(params, value, -bounding, bounding)
}

fn super_simplex(params: &Params, seed: i32, p: Point) -> f32 {
    let seed = seed.wrapping_add(params.int(1));
    let frequency = params.derived[FREQUENCY];
    let [x, y, z] = [p[0] * frequency, p[1] * frequency, p[2] * frequency];
    let skew = (1.0f64 / 3.0) as f32;
    let reflect_unskew = -0.5f32;
    let twice_unskew = -0.25f32;
    let distance_squared_a = 0.75f32;
    let distance_squared_b = 1.0f32;
    let falloff_radius_squared = distance_squared_a;

    let skew_delta = skew * (x + y + z);
    let (x_skewed, y_skewed, z_skewed) = (x + skew_delta, y + skew_delta, z + skew_delta);
    let mut x_base = x_skewed.floor();
    let mut y_base = y_skewed.floor();
    let mut z_base = z_skewed.floor();
    let mut dx_skewed = x_skewed - x_base;
    let mut dy_skewed = y_skewed - y_base;
    let mut dz_skewed = z_skewed - z_base;

    {
        let twice_delta = twice_unskew * (dx_skewed + dy_skewed + dz_skewed);
        let x_normal = dx_skewed + twice_delta;
        let y_normal = dy_skewed + twice_delta;
        let z_normal = dz_skewed + twice_delta;
        let xyz_normal = -twice_delta;
        let mut max_score = 0.375f32;
        let mut move_bits: i32 = if xyz_normal > max_score { -1 } else { 0 };
        max_score = max(max_score, xyz_normal);
        let mut consider = |score: f32, bits: i32, max_score: &mut f32| {
            if score > *max_score {
                move_bits = bits;
            }
            *max_score = max(*max_score, score);
        };
        consider(x_normal, 0b001, &mut max_score);
        consider(y_normal, 0b010, &mut max_score);
        consider(z_normal, 0b100, &mut max_score);
        max_score += 0.125 - xyz_normal;
        consider(-z_normal, 0b011, &mut max_score);
        consider(-y_normal, 0b101, &mut max_score);
        consider(-x_normal, 0b110, &mut max_score);
        let (move_x, move_y, move_z) = (move_bits & 1 != 0, move_bits & 2 != 0, move_bits & 4 != 0);
        if move_x {
            x_base += 1.0;
            dx_skewed -= 1.0;
        }
        if move_y {
            y_base += 1.0;
            dy_skewed -= 1.0;
        }
        if move_z {
            z_base += 1.0;
            dz_skewed -= 1.0;
        }
    }

    let x_primed = convert(x_base).wrapping_mul(PRIME_X);
    let y_primed = convert(y_base).wrapping_mul(PRIME_Y);
    let z_primed = convert(z_base).wrapping_mul(PRIME_Z);

    let skewed_sum = dx_skewed + dy_skewed + dz_skewed;
    let twice_delta = twice_unskew * skewed_sum;
    let x_normal = dx_skewed + twice_delta;
    let y_normal = dy_skewed + twice_delta;
    let z_normal = dz_skewed + twice_delta;
    let xyz_normal = -twice_delta;

    let unskew_delta = reflect_unskew * skewed_sum;
    let dx = dx_skewed + unskew_delta;
    let dy = dy_skewed + unskew_delta;
    let dz = dz_skewed + unskew_delta;
    let coordinate_sum = (1.0f64 + 3.0 * -0.5) as f32 * skewed_sum;

    let falloff_base = (falloff_radius_squared - dx * dx - dy * dy - dz * dz) * 0.5;
    let stem_a = falloff_base - (f64::from(distance_squared_a) * 0.5) as f32;
    let stem_b = falloff_base - (f64::from(distance_squared_b) * 0.5) as f32;
    let fourth = |base: f32| (base * base) * (base * base);
    let mut value =
        fourth(falloff_base) * gradient_dot(hash(seed, x_primed, y_primed, z_primed), dx, dy, dz);

    // Vertex <1, 1, 1> or <-1, -1, -1>.
    {
        let negative = xyz_normal < 0.0;
        let step = |prime: i32| {
            if negative {
                prime.wrapping_neg()
            } else {
                prime
            }
        };
        let offset = flip(((3.0f64 * -0.5) + 1.0) as f32, negative);
        let gradient = gradient_dot(
            hash(
                seed,
                x_primed.wrapping_add(step(PRIME_X)),
                y_primed.wrapping_add(step(PRIME_Y)),
                z_primed.wrapping_add(step(PRIME_Z)),
            ),
            dx - offset,
            dy - offset,
            dz - offset,
        );
        let base = max(offset * coordinate_sum + stem_a, 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <1, 1, 0> or <-1, -1, 0>.
    {
        let negative = xyz_normal < z_normal;
        let step = |prime: i32| {
            if negative {
                prime.wrapping_neg()
            } else {
                prime
            }
        };
        let offset = flip(2.0f32 * -0.5, negative);
        let gradient = gradient_dot(
            hash(
                seed,
                x_primed.wrapping_add(step(PRIME_X)),
                y_primed.wrapping_add(step(PRIME_Y)),
                z_primed,
            ),
            dx,
            dy,
            dz - offset,
        );
        let base = min(flip(dz, negative) - stem_b, 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <1, 0, 1> or <-1, 0, -1>.
    {
        let negative = xyz_normal < y_normal;
        let step = |prime: i32| {
            if negative {
                prime.wrapping_neg()
            } else {
                prime
            }
        };
        let offset = flip(2.0f32 * -0.5, negative);
        let gradient = gradient_dot(
            hash(
                seed,
                x_primed.wrapping_add(step(PRIME_X)),
                y_primed,
                z_primed.wrapping_add(step(PRIME_Z)),
            ),
            dx,
            dy - offset,
            dz,
        );
        let base = min(flip(dy, negative) - stem_b, 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <0, 1, 1> or <0, -1, -1>.
    {
        let negative = xyz_normal < x_normal;
        let step = |prime: i32| {
            if negative {
                prime.wrapping_neg()
            } else {
                prime
            }
        };
        let offset = flip(2.0f32 * -0.5, negative);
        let gradient = gradient_dot(
            hash(
                seed,
                x_primed,
                y_primed.wrapping_add(step(PRIME_Y)),
                z_primed.wrapping_add(step(PRIME_Z)),
            ),
            dx - offset,
            dy,
            dz,
        );
        let base = min(flip(dx, negative) - stem_b, 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <1, 0, 0> or <-1, 0, 0>.
    {
        let negative = x_normal < 0.0;
        let step = if negative {
            PRIME_X.wrapping_neg()
        } else {
            PRIME_X
        };
        let offset = flip(reflect_unskew, negative);
        let gradient = gradient_dot(
            hash(seed, x_primed.wrapping_add(step), y_primed, z_primed),
            dx + offset,
            dy - offset,
            dz - offset,
        );
        let base = max(offset * coordinate_sum + stem_a + flip(dx, negative), 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <0, 1, 0> or <0, -1, 0>.
    {
        let negative = y_normal < 0.0;
        let step = if negative {
            PRIME_Y.wrapping_neg()
        } else {
            PRIME_Y
        };
        let offset = flip(reflect_unskew, negative);
        let gradient = gradient_dot(
            hash(seed, x_primed, y_primed.wrapping_add(step), z_primed),
            dx - offset,
            dy + offset,
            dz - offset,
        );
        let base = max(offset * coordinate_sum + stem_a + flip(dy, negative), 0.0);
        value = fourth(base) * gradient + value;
    }
    // Vertex <0, 0, 1> or <0, 0, -1>.
    {
        let negative = z_normal < 0.0;
        let step = if negative {
            PRIME_Z.wrapping_neg()
        } else {
            PRIME_Z
        };
        let offset = flip(reflect_unskew, negative);
        let gradient = gradient_dot(
            hash(seed, x_primed, y_primed, z_primed.wrapping_add(step)),
            dx - offset,
            dy - offset,
            dz + offset,
        );
        let base = max(offset * coordinate_sum + stem_a + flip(dz, negative), 0.0);
        value = fourth(base) * gradient + value;
    }
    let bounding = 0.0069091119803488254547119140625_f32;
    scale_output(params, value, -bounding, bounding)
}

/// Adds the gradient warp at `point` (already scaled by the warp frequency) to `out`, and returns
/// the squared length of the warp vector.
fn warp_gradient(params: &Params, seed: i32, amplitude: f32, point: Point, out: &mut Point) -> f32 {
    let seed = seed.wrapping_add(params.int(1));
    let [x, y, z] = point;
    let (xs, ys, zs) = (x.floor(), y.floor(), z.floor());
    let x0 = convert(xs).wrapping_mul(PRIME_X);
    let y0 = convert(ys).wrapping_mul(PRIME_Y);
    let z0 = convert(zs).wrapping_mul(PRIME_Z);
    let x1 = x0.wrapping_add(PRIME_X);
    let y1 = y0.wrapping_add(PRIME_Y);
    let z1 = z0.wrapping_add(PRIME_Z);
    let xs1 = hermite(x - xs);
    let ys1 = hermite(y - ys);
    let zs1 = hermite(z - zs);
    let xs0 = 1.0 - xs1;
    let ys0 = 1.0 - ys1;
    let zs0 = 1.0 - zs1;
    let normalise = 1.0 / (1023.0f32 / 2.0);
    let corner = |hash: i32, contribution: f32, warp: &mut [f32; 3]| {
        warp[0] = contribution * (hash & 0x3ff) as f32 + warp[0];
        warp[1] = contribution * ((hash >> 11) & 0x3ff) as f32 + warp[1];
        warp[2] = contribution * ((hash as u32) >> 22) as f32 + warp[2];
    };
    let hash000 = hash_hb(seed, x0, y0, z0);
    let contribution000 = xs0 * ys0 * zs0;
    let mut warp = [
        contribution000 * (hash000 & 0x3ff) as f32,
        contribution000 * ((hash000 >> 11) & 0x3ff) as f32,
        contribution000 * ((hash000 as u32) >> 22) as f32,
    ];
    corner(hash_hb(seed, x1, y0, z0), xs1 * ys0 * zs0, &mut warp);
    corner(hash_hb(seed, x0, y1, z0), xs0 * ys1 * zs0, &mut warp);
    corner(hash_hb(seed, x1, y1, z0), xs1 * ys1 * zs0, &mut warp);
    corner(hash_hb(seed, x0, y0, z1), xs0 * ys0 * zs1, &mut warp);
    corner(hash_hb(seed, x1, y0, z1), xs1 * ys0 * zs1, &mut warp);
    corner(hash_hb(seed, x0, y1, z1), xs0 * ys1 * zs1, &mut warp);
    corner(hash_hb(seed, x1, y1, z1), xs1 * ys1 * zs1, &mut warp);
    for (axis, slot) in warp.iter_mut().enumerate() {
        *slot = *slot * normalise - 1.0;
        out[axis] = *slot * (amplitude * params.float(2 + axis)) + out[axis];
    }
    warp[0] * warp[0] + (warp[1] * warp[1] + warp[2] * warp[2])
}

fn sample_point(graph: &NodeGraph<'_>, seed: i32, point: Point) -> f32 {
    let context = Context {
        nodes: &graph.nodes,
    };
    let seed = seed.wrapping_add(graph.seed_offset);
    let scaled = [
        point[0] * graph.frequency,
        point[1] * graph.frequency,
        point[2] * graph.frequency,
    ];
    context.eval_node(graph.root, seed, scaled) * graph.amplitude_m
}

/// Samples the graph at a unit body direction.
///
/// The input point is the direction times the graph's frequency, the output is scaled by its
/// amplitude in metres, and the seed is the world seed plus the graph's seed offset. The result is
/// the same bits for one binary on every engine.
pub fn sample(graph: &NodeGraph<'_>, seed: i32, dir: [f32; 3]) -> f32 {
    sample_point(graph, seed, dir)
}

/// Samples many directions into `out`.
///
/// # Panics
///
/// Panics when `out` is shorter than `dirs`.
pub fn sample_many(graph: &NodeGraph<'_>, seed: i32, dirs: &[[f32; 3]], out: &mut [f32]) {
    assert!(
        out.len() >= dirs.len(),
        "the output buffer is shorter than the directions"
    );
    for (slot, dir) in out.iter_mut().zip(dirs) {
        *slot = sample_point(graph, seed, *dir);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::graph::decode::decode;
    use crate::graph::embedded::{CAVERN, DETAIL, ELEVATION, MOISTURE};
    use crate::graph::testing::{constant, encode};

    fn directions() -> Vec<[f32; 3]> {
        // A golden spiral covers the sphere without a seam.
        let golden = std::f64::consts::PI * (3.0 - 5.0_f64.sqrt());
        (0..4096)
            .map(|index| {
                let y = 1.0 - 2.0 * (f64::from(index) + 0.5) / 4096.0;
                let radius = (1.0 - y * y).sqrt();
                let angle = golden * f64::from(index);
                [
                    (radius * angle.cos()) as f32,
                    y as f32,
                    (radius * angle.sin()) as f32,
                ]
            })
            .collect()
    }

    // spec: CITY-PLANET-R015.3
    #[test]
    fn scalar_eval_is_stable_and_seamless() {
        let directions = directions();
        for graph in [&ELEVATION, &DETAIL, &CAVERN, &MOISTURE] {
            let mut first = vec![0.0; directions.len()];
            let mut second = vec![0.0; directions.len()];
            sample_many(graph, 42, &directions, &mut first);
            sample_many(graph, 42, &directions, &mut second);
            let bits = |values: &[f32]| {
                values
                    .iter()
                    .map(|value| value.to_bits())
                    .collect::<Vec<_>>()
            };
            assert_eq!(bits(&first), bits(&second), "two runs give equal bits");
            assert!(first.iter().all(|value| value.is_finite()));
            for (single, direction) in first.iter().zip(&directions) {
                assert_eq!(
                    single.to_bits(),
                    sample(graph, 42, *direction).to_bits(),
                    "sample_many equals sample"
                );
            }
        }

        // Longitude -180 and +180 name one meridian plane: the same point must give the same height.
        for step in -8..=8 {
            let latitude = step as f32 * 0.17;
            let west = [-latitude.cos(), latitude.sin(), 0.0_f32];
            let east = [-latitude.cos(), latitude.sin(), -0.0_f32];
            for graph in [&ELEVATION, &DETAIL] {
                assert_eq!(sample(graph, 42, west), sample(graph, 42, east));
            }
        }

        // A Constant graph returns its value times the amplitude.
        let mut graph = decode(&encode(&constant(0.75))).expect("a constant decodes");
        graph.amplitude_m = 1200.0;
        for direction in directions.iter().take(64) {
            assert_eq!(sample(&graph, 42, *direction), 0.75 * 1200.0);
        }
    }
}
