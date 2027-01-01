/**
 * @file lookAt.ts
 * @description The look-at quaternion writer the city's cameras share: the
 * quaternion that orients a camera — whose forward is its -Z — from an eye
 * at a target, with the world up (0, 1, 0) as the reference. The planning,
 * street and chase cameras of CITY-AVATAR-R010.1 to CITY-AVATAR-R010.3 use
 * this one writer; it writes into the caller's buffer in place, so the
 * per-frame path allocates nothing (CITY-ARCH-R017).
 */
// part of the open row CITY-AVATAR-R010.3

/** Writes the quaternion that looks from the eye at the target, the camera's -Z forward. */
export function writeLookQuaternion(
  out: [number, number, number, number],
  eyeX: number,
  eyeY: number,
  eyeZ: number,
  targetX: number,
  targetY: number,
  targetZ: number,
): void {
  // The camera's +Z points from the target to the eye.
  let zx = eyeX - targetX
  let zy = eyeY - targetY
  let zz = eyeZ - targetZ
  const zLen = Math.hypot(zx, zy, zz) || 1
  zx /= zLen
  zy /= zLen
  zz /= zLen
  // The camera's +X: the cross of the world up (0, 1, 0) with +Z.
  let xx = zz
  const xy = 0
  let xz = -zx
  const xLen = Math.hypot(xx, xy, xz) || 1
  xx /= xLen
  xz /= xLen
  // The camera's +Y: the cross of +Z with +X.
  const yx = zy * xz - zz * xy
  const yy = zz * xx - zx * xz
  const yz = zx * xy - zy * xx
  // The rotation matrix's columns are +X, +Y and +Z; the trace formula gives
  // the quaternion.
  const m11 = xx
  const m12 = yx
  const m13 = zx
  const m21 = xy
  const m22 = yy
  const m23 = zy
  const m31 = xz
  const m32 = yz
  const m33 = zz
  const trace = m11 + m22 + m33
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2
    out[3] = 0.25 * s
    out[0] = (m32 - m23) / s
    out[1] = (m13 - m31) / s
    out[2] = (m21 - m12) / s
  } else if (m11 > m22 && m11 > m33) {
    const s = Math.sqrt(1 + m11 - m22 - m33) * 2
    out[3] = (m32 - m23) / s
    out[0] = 0.25 * s
    out[1] = (m12 + m21) / s
    out[2] = (m13 + m31) / s
  } else if (m22 > m33) {
    const s = Math.sqrt(1 + m22 - m11 - m33) * 2
    out[3] = (m13 - m31) / s
    out[0] = (m12 + m21) / s
    out[1] = 0.25 * s
    out[2] = (m23 + m32) / s
  } else {
    const s = Math.sqrt(1 + m33 - m11 - m22) * 2
    out[3] = (m21 - m12) / s
    out[0] = (m13 + m31) / s
    out[1] = (m23 + m32) / s
    out[2] = 0.25 * s
  }
}
