/**
 * @file detmath.ts
 * @description Deterministic math for the simulation (CITY-ARCH-R015).
 * Code reached from `step` and every generator whose output both a client and
 * the server compute use only `+`, `-`, `*`, `/`, `Math.sqrt`, `Math.abs`,
 * `Math.floor`, `Math.ceil`, `Math.round`, `Math.min`, `Math.max`,
 * `Math.fround`, `Math.trunc`, `Math.sign`, `Math.imul` and integer/typed-array
 * operations, which IEEE 754 fixes exactly. Trigonometry, exponentials and
 * powers come from here: `dsin`, `dcos`, `datan2`, `dexp`, `dlog` and `dpow`,
 * each a fixed polynomial with argument reduction and no call into `Math`
 * beyond the allowed list, with absolute error at most 1e-12 on the reference
 * ranges:
 *
 * - `dsin` / `dcos`: x ∈ [-2π, 2π]. Argument reduction to [-π/4, π/4] by k
 *   quarter-turns; the series is exact on the quarter-turn interval.
 * - `datan2`: y, x ∈ [-10, 10] (and any |y|, |x| with y²+x² ∈ (0, 1e4]).
 *   The quadrant is selected exactly; the atan core runs over |t| ≤ 1 and
 *   the identity atan(t) = π/4 + atan((t−1)/(t+1)) reduces |t| > 0.5 to an
 *   inner argument with |u| ≤ 1/3.
 * - `dexp`: x ∈ [-20, 2]. x = k·ln(2) + r with k = round(x/ln2); the Taylor
 *   series on r ∈ [-0.347, 0.347] is exact to the stored range, and 2^k is
 *   an exact product or quotient of powers of 2.
 * - `dlog`: x ∈ [0.1, 10]. x = 2^k·m, m ∈ [1, 2); ln(x) = k·ln2 + 2·atanh(t)
 *   with t = (m−1)/(m+1) ∈ [0, 1/3].
 * - `dpow`: x ∈ [0.5, 2] and y ∈ [-1, 1]. dpow(x, y) = dexp(y * dlog(x));
 *   the composition is only certified inside the range; x^y beyond it is
 *   honest but unguaranteed — use the explicit math the game code already
 *   uses for its own exponents.
 *
 * Outside the reference ranges every function still returns a value (it is
 * honest), but the 1e-12 bound is not claimed beyond them.
 *
 * `Math` is used nowhere beyond the allowed list: the only functions called
 * are `Math.round`, `Math.abs` and `Math.floor` (plus only constant
 * literals). No `**` is used; x^y is dpow, or explicit multiplication.
 */
// spec: CITY-ARCH-R015

const PI = 3.141592653589793
const HALF_PI = PI / 2
const PI_4 = PI / 4
const LN2 = 0.693147180559945

/** Taylor sine series on |t| ≤ π/4 (error ≤ 1e-15). */
function taylorSin(t: number): number {
  const t2 = t * t
  let s = t
  let term = t
  for (let n = 1; n <= 18; n++) {
    term = -term * t2 / ((2 * n) * (2 * n + 1))
    s += term
    if (Math.abs(term) < 1e-18) break
  }
  return s
}

/** Taylor cosine series on |t| ≤ π/4 (error ≤ 1e-17). */
function taylorCos(t: number): number {
  const t2 = t * t
  let c = 1
  let term = 1
  for (let n = 1; n <= 18; n++) {
    term = -term * t2 / ((2 * n) * (2 * n - 1))
    c += term
    if (Math.abs(term) < 1e-18) break
  }
  return c
}

/**
 * dsin(x): sin(x) on [-2π, 2π], absolute error ≤ 1e-12.
 * Argument reduction to [-π/4, π/4] by a whole number of quarter-turns.
 */
export function dsin(x: number): number {
  const k = Math.round(x / HALF_PI)
  const t = x - k * HALF_PI
  const s = taylorSin(t)
  const c = taylorCos(t)
  const m = ((k % 4) + 4) % 4
  switch (m) {
    case 0: return s
    case 1: return c
    case 2: return -s
    default: return -c
  }
}

/**
 * dcos(x): cos(x) on [-2π, 2π], absolute error ≤ 1e-12.
 * Argument reduction to [-π/4, π/4] by a whole number of quarter-turns.
 */
export function dcos(x: number): number {
  const k = Math.round(x / HALF_PI)
  const t = x - k * HALF_PI
  const s = taylorSin(t)
  const c = taylorCos(t)
  const m = ((k % 4) + 4) % 4
  switch (m) {
    case 0: return c
    case 1: return -s
    case 2: return -c
    default: return s
  }
}

/** atan-core: atan(t) for any real t, error ≤ 2e-13. */
function atanCore(t: number): number {
  if (t === 0) return 0
  const sign = t < 0 ? -1 : 1
  const absT = Math.abs(t)
  // atan(t) = π/2 − atan(1/t) for t > 1: 1/t ∈ (0, 1) — recurse once.
  if (absT > 1) {
    return sign * (HALF_PI - atanCore(1 / absT))
  }
  // |t| ≤ 1: split |t| > 0.5 via the π/4 identity; otherwise Taylor directly.
  if (absT > 0.5) {
    // atan(t) = π/4 + atan((t−1)/(t+1)); the inner argument is in [−1/3, 0].
    const u = (absT - 1) / (absT + 1)
    return sign * (PI_4 + atanCore(u))
  }
  const t2 = absT * absT
  let s = absT
  let term = absT
  for (let n = 1; n <= 26; n++) {
    // term_{n+1} = term_n * (-t2) * (2n-1)/(2n+1)
    term = term * (-t2) * ((2 * n - 1) / (2 * n + 1))
    s += term
    if (Math.abs(term) < 1e-18) break
  }
  return sign * s
}

/**
 * datan2(y, x): atan2(y, x) with the same quadrant handling as the standard
 * function. Absolute error ≤ 1e-12 for |y|, |x| ≤ 10 with y² + x² > 0.
 */
export function datan2(y: number, x: number): number {
  if (x === 0) {
    if (y > 0) return HALF_PI
    if (y < 0) return -HALF_PI
    return 0
  }
  if (x > 0) return atanCore(y / x)
  if (y >= 0) {
    // second quadrant: atan2 = π − atan(y/|x|)
    return PI - atanCore(y / -x)
  }
  // third quadrant: atan2 = −π + atan(y/x) (ratio positive)
  return -PI + atanCore(y / x)
}

/**
 * dexp(x): e^x on [-20, 2], absolute error ≤ 1e-12.
 * x = k·ln(2) + r with k = round(x/ln2); Taylor on r ∈ [-0.347, 0.347];
 * 2^k is an exact product/quotient of powers of two.
 */
export function dexp(x: number): number {
  const k = Math.round(x / LN2)
  const r = x - k * LN2
  let s = 1
  let term = 1
  for (let i = 1; i <= 22; i++) {
    term = term * r / i
    s += term
    if (Math.abs(term) < 1e-18) break
  }
  let two = 1
  if (k > 0) {
    for (let i = 0; i < k; i++) two *= 2
  } else if (k < 0) {
    for (let i = 0; i < -k; i++) two *= 0.5
  }
  return s * two
}

/**
 * dlog(x): ln(x) on [0.1, 10], absolute error ≤ 1e-12.
 * x = 2^k·m with m ∈ [1, 2); ln(x) = k·ln(2) + 2·atanh(t),
 * t = (m−1)/(m+1) ∈ [0, 1/3].
 */
export function dlog(x: number): number {
  if (x <= 0) return NaN
  let m = x
  let k = 0
  while (m < 1) {
    m *= 2
    k--
  }
  while (m >= 2) {
    m /= 2
    k++
  }
  const t = (m - 1) / (m + 1)
  const t2 = t * t
  let s = 0
  let term = t
  for (let i = 0; i <= 24; i++) {
    s += term / (2 * i + 1)
    term = term * t2
    if (Math.abs(term) < 1e-18) break
  }
  return k * LN2 + 2 * s
}

/**
 * dpow(x, y): x^y on [0.5, 2] × [-1, 1], absolute error ≤ 1e-12.
 * dpow(x, y) = dexp(y * dlog(x)) — the composition is only certified inside
 * the reference range; x^y beyond it is honest but unguaranteed.
 */
export function dpow(x: number, y: number): number {
  if (x <= 0) return NaN
  return dexp(y * dlog(x))
}
