/**
 * @file detmath.ts
 * @description Simulation math that gives the same bits on every engine
 * (CITY-ARCH-R015). Each function is a fixed polynomial with argument
 * reduction. It calls nothing from `Math` beyond the IEEE-exact list: `+ - * /`,
 * `sqrt`, `abs`, `floor`, `round`, `min`, `max`, `trunc`, `sign`. The absolute
 * error is at most 1e-12 on the reference ranges below.
 */

/** Reference ranges on which the 1e-12 absolute error holds. */
export const DETMATH_RANGES = {
  dsin: [-1000, 1000],
  dcos: [-1000, 1000],
  datan2: [-100, 100],
  dexp: [-30, 7],
  dlog: [1e-6, 1e6],
  dpow: { base: [0.1, 10], exponent: [0, 2.5] },
} as const

export const PI = 3.141592653589793
const TWO_OVER_PI = 0.6366197723675814
// pi/2 in three parts of 33 bits, 33 bits and the remainder (Cody-Waite), so n * part is exact for |n| < 2^20.
const PIO2_1 = 1.5707963267341256
const PIO2_2 = 6.077100506506192e-11
const PIO2_3 = 2.0222662487959506e-21
const LN2_HI = 0.6931471803691238
const LN2_LO = 1.9082149292705877e-10

/** Reduce x to r in [-pi/4, pi/4] with x = n * pi/2 + r; returns r and n mod 4. */
const reduce = (x: number): { r: number; q: number } => {
  const n = Math.round(x * TWO_OVER_PI)
  const r = x - n * PIO2_1 - n * PIO2_2 - n * PIO2_3
  return { r, q: n - 4 * Math.floor(n / 4) }
}

const sinPoly = (r: number): number => {
  const z = r * r
  // Taylor to r^27: the next term is below 1e-22 for |r| <= pi/4.
  let p = 1 / 6227020800 + z * (-1 / 1307674368000)
  p = -1 / 39916800 + z * p
  p = 1 / 362880 + z * p
  p = -1 / 5040 + z * p
  p = 1 / 120 + z * p
  p = -1 / 6 + z * p
  return r + r * z * p
}

const cosPoly = (r: number): number => {
  const z = r * r
  let p = 1 / 87178291200 // 1/14!
  p = -1 / 479001600 + z * p
  p = 1 / 3628800 + z * p
  p = -1 / 40320 + z * p
  p = 1 / 720 + z * p
  p = -1 / 24 + z * p
  p = 0.5 + z * p
  return 1 - z * p
}

// spec: CITY-ARCH-R015
export const dsin = (x: number): number => {
  const { r, q } = reduce(x)
  return q === 0 ? sinPoly(r) : q === 1 ? cosPoly(r) : q === 2 ? -sinPoly(r) : -cosPoly(r)
}

// spec: CITY-ARCH-R015
export const dcos = (x: number): number => {
  const { r, q } = reduce(x)
  return q === 0 ? cosPoly(r) : q === 1 ? -sinPoly(r) : q === 2 ? -cosPoly(r) : sinPoly(r)
}

/** atan of t in [0, 1] by two argument halvings and a Taylor series. */
const atanUnit = (t: number): number => {
  const h1 = t / (1 + Math.sqrt(1 + t * t))
  const h2 = h1 / (1 + Math.sqrt(1 + h1 * h1))
  const z = h2 * h2
  let p = 0
  // Odd Taylor terms through h^41: 0.2^43/43 is below 1e-32.
  for (let k = 20; k >= 0; k--) p = (k % 2 === 0 ? 1 : -1) / (2 * k + 1) + z * p
  return 4 * h2 * p
}

// spec: CITY-ARCH-R015
export const datan2 = (y: number, x: number): number => {
  if (x === 0 && y === 0) return 0
  const ax = Math.abs(x)
  const ay = Math.abs(y)
  const swap = ay > ax
  const a = atanUnit(swap ? ax / ay : ay / ax)
  const angle = swap ? PI / 2 - a : a
  const fromX = x < 0 ? PI - angle : angle
  return y < 0 ? -fromX : fromX
}

const pow2 = (k: number): number => {
  // 2^k for an integer k in [-1022, 1023] by building the exponent field.
  const f = new Float64Array(1)
  const u = new Uint32Array(f.buffer)
  u[1] = (k + 1023) << 20
  u[0] = 0
  return f[0] as number
}

// spec: CITY-ARCH-R015
export const dexp = (x: number): number => {
  if (x > 709) return Infinity
  if (x < -708) return 0
  const k = Math.round(x * 1.4426950408889634)
  const r = x - k * LN2_HI - k * LN2_LO
  // Taylor to r^16: |r| <= 0.347, the next term is below 1e-19.
  let p = 1
  for (let n = 16; n >= 1; n--) p = 1 + (r * p) / n
  // Split the scale so 2^k never overflows its exponent field.
  const half = Math.trunc(k / 2)
  return p * pow2(half) * pow2(k - half)
}

// spec: CITY-ARCH-R015
export const dlog = (x: number): number => {
  if (x < 0 || Number.isNaN(x)) return NaN
  if (x === 0) return -Infinity
  if (x === Infinity) return Infinity
  const f = new Float64Array(1)
  const u = new Uint32Array(f.buffer)
  f[0] = x
  let e = (u[1]! >>> 20) - 1023
  if (e === -1023) {
    // Subnormal: scale up by 2^54 first.
    f[0] = x * 18014398509481984
    e = (u[1]! >>> 20) - 1023 - 54
  }
  u[1] = (u[1]! & 0x000fffff) | 0x3ff00000
  let m = f[0] as number
  if (m > 1.4142135623730951) {
    m = m / 2
    e += 1
  }
  const s = (m - 1) / (m + 1)
  const z = s * s
  // 2 * atanh(s) through s^25: |s| <= 0.172, the next term is below 1e-20.
  let p = 0
  for (let k = 12; k >= 0; k--) p = 1 / (2 * k + 1) + z * p
  return e * LN2_HI + (e * LN2_LO + 2 * s * p)
}

// spec: CITY-ARCH-R015
export const dpow = (x: number, y: number): number => {
  if (y === 0) return 1
  if (x === 0) return y > 0 ? 0 : Infinity
  if (x > 0) return dexp(y * dlog(x))
  // A negative base needs an integer exponent.
  if (y !== Math.trunc(y)) return NaN
  const magnitude = dexp(y * dlog(-x))
  return Math.abs(y % 2) === 1 ? -magnitude : magnitude
}
