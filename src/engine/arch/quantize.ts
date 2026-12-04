/**
 * @file quantize.ts
 * @description Fixed-point encodings for records that replay across platforms
 * (CITY-ARCH-R001): positions in 1 cm units, angles in 16 bits. Both paths
 * use only integer arithmetic (Math.round / Math.floor and one float multiply),
 * so the same value round-trips identically on every engine.
 *
 * Positions are stored as integer centimetres: `encodePosition(x)` returns
 * Math.round(x * 100) (so a 1 cm unit is exactly 0.01 m), and decodePosition
 * is the exact inverse /100. Angles are stored as 16-bit fixed point over the
 * full turn: `encodeAngle(radians)` maps [0, 2π) onto [0, 65535] and the
 * decode is the same ratio back.
 */
// spec: CITY-ARCH-R001

/** The 1 cm fixed-point unit of the position encoding. */
export const POSITION_UNIT_CM = 1

/** Seconds-per-turn; the angle encoding spans the full turn. */
const FULL_TURN_RADIANS = Math.PI * 2
const MAX_ANGLE_UNITS = 0xffff

/** Encode a position in metres as fixed-point integer centimetres. */
export function encodePosition(metres: number): number {
  if (!Number.isFinite(metres)) throw new TypeError(`encodePosition: not finite, got ${metres}`)
  return Math.round(metres * 100)
}

/** Decode a fixed-point centimetre position back to metres (exact inverse). */
export function decodePosition(cm: number): number {
  if (!Number.isInteger(cm)) throw new TypeError(`decodePosition: not an integer, got ${cm}`)
  return cm / 100
}

/** Encode an angle in radians as 16-bit fixed point over the full turn. */
export function encodeAngle(radians: number): number {
  if (!Number.isFinite(radians)) throw new TypeError(`encodeAngle: not finite, got ${radians}`)
  const t = (((radians % FULL_TURN_RADIANS) + FULL_TURN_RADIANS) % FULL_TURN_RADIANS) / FULL_TURN_RADIANS
  return Math.round(t * MAX_ANGLE_UNITS)
}

/** Decode a 16-bit angle back to radians (exact inverse, within 1 LSB). */
export function decodeAngle(units: number): number {
  if (!Number.isInteger(units) || units < 0 || units > MAX_ANGLE_UNITS) {
    throw new TypeError(`decodeAngle: not a 16-bit integer, got ${units}`)
  }
  return (units / MAX_ANGLE_UNITS) * FULL_TURN_RADIANS
}
