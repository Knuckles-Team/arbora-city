/**
 * @file planning.ts
 * @description The planning camera of CITY-AVATAR-R010.1: in `Overview` the
 * camera orbits a ground target — zoom 40 through 2000 m, tilt 30 through 80
 * degrees from the horizon, yaw wrapping at 360, the target panning at 0.5
 * times the camera height per second and clamped to the island's coast. The
 * pose buffer is written in place, so the per-frame path allocates nothing
 * (CITY-ARCH-R017).
 */
// spec: CITY-AVATAR-R010.1
import type { CameraPose } from '../cameraRig'
import { islandShoreDistance } from '../../core/worldgen'

/** The zoom bounds in metres: the wheel or pinch cannot go past either. */
const ZOOM_MIN_M = 40
const ZOOM_MAX_M = 2000
/** The tilt bounds from the horizon in radians: 30 through 80 degrees. */
const TILT_MIN_RAD = (30 * Math.PI) / 180
const TILT_MAX_RAD = (80 * Math.PI) / 180
/** The start state: 120 m out, 45 degrees of tilt, yaw 0, over (0, 0). */
const INITIAL_DISTANCE_M = 120
const INITIAL_TILT_RAD = (45 * Math.PI) / 180
/** The pan runs at this fraction of the camera height in metres per second. */
const PAN_SPEED_FACTOR = 0.5
/** The inland anchor the coast clamp bisects from; the island holds (0, 0) well inland. */
const ANCHOR_X = 0
const ANCHOR_Z = 0
const CLAMP_STEPS = 32

function clamp(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value
}

/** Wraps an angle into (-pi, pi]: the yaw wraps at 360 degrees. */
function wrapPi(angle: number): number {
  const tau = Math.PI * 2
  let wrapped = angle % tau
  if (wrapped > Math.PI) wrapped -= tau
  if (wrapped <= -Math.PI) wrapped += tau
  return wrapped
}

/** Writes the quaternion that looks from the eye at the target, the camera's -Z forward. */
function writeLookQuaternion(
  out: [number, number, number, number],
  eyeX: number,
  eyeY: number,
  eyeZ: number,
  targetX: number,
  targetZ: number,
): void {
  // The camera's +Z points from the target to the eye; the target sits on the ground plane.
  let zx = eyeX - targetX
  let zy = eyeY
  let zz = eyeZ - targetZ
  const zLen = Math.hypot(zx, zy, zz) || 1
  zx /= zLen
  zy /= zLen
  zz /= zLen
  // The camera's +X: the cross of the world up (0, 1, 0) with +Z. The tilt
  // clamp keeps a horizontal component, so this never degenerates.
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

/** The planning camera: one ground target, one orbit around it, clamped at every seam. */
export class PlanningCamera {
  private targetXM = ANCHOR_X
  private targetZM = ANCHOR_Z
  private distance = INITIAL_DISTANCE_M
  private tiltRad = INITIAL_TILT_RAD
  private yaw = 0
  /** The pose buffer the getter returns; written in place, never reallocated. */
  private readonly poseOut: CameraPose = { position: [0, 0, 0], quaternion: [0, 0, 0, 1] }

  /** The zoom distance in metres, 40 through 2000. */
  get distanceM(): number {
    return this.distance
  }
  /** The tilt from the horizon in degrees, 30 through 80. */
  get tiltDeg(): number {
    return (this.tiltRad * 180) / Math.PI
  }
  /** The yaw in radians, wrapped at 360 degrees. */
  get yawRad(): number {
    return this.yaw
  }
  /** The ground target's x in metres. */
  get targetX(): number {
    return this.targetXM
  }
  /** The ground target's z in metres. */
  get targetZ(): number {
    return this.targetZM
  }

  /** The look-at-target pose: the eye the distance along the yaw and tilt above the target. */
  get pose(): CameraPose {
    const horizontal = this.distance * Math.cos(this.tiltRad)
    const eyeX = this.targetXM + Math.cos(this.yaw) * horizontal
    const eyeY = this.distance * Math.sin(this.tiltRad)
    const eyeZ = this.targetZM + Math.sin(this.yaw) * horizontal
    this.poseOut.position[0] = eyeX
    this.poseOut.position[1] = eyeY
    this.poseOut.position[2] = eyeZ
    writeLookQuaternion(this.poseOut.quaternion, eyeX, eyeY, eyeZ, this.targetXM, this.targetZM)
    return this.poseOut
  }

  /** The wheel or pinch: a positive delta zooms out; clamped at 40 and 2000 m. */
  zoomBy(deltaM: number): void {
    this.distance = clamp(this.distance + deltaM, ZOOM_MIN_M, ZOOM_MAX_M)
  }

  /** The right drag or right stick: the yaw wraps at 360, the tilt clamps at 30 and 80 degrees. */
  orbitBy(deltaYawRad: number, deltaTiltRad: number): void {
    this.yaw = wrapPi(this.yaw + deltaYawRad)
    this.tiltRad = clamp(this.tiltRad + deltaTiltRad, TILT_MIN_RAD, TILT_MAX_RAD)
  }

  /** WASD or the left stick: the target moves per axis, unnormalised, at half the camera height per second. */
  pan(dtMs: number, moveX: number, moveZ: number): void {
    const height = this.distance * Math.sin(this.tiltRad)
    const speed = PAN_SPEED_FACTOR * height
    const dt = dtMs / 1000
    this.targetXM += moveX * speed * dt
    this.targetZM += moveZ * speed * dt
    this.clampToCoast()
  }

  /** The target stays on the island: an offshore request bisects back to the coast. */
  private clampToCoast(): void {
    if (islandShoreDistance(this.targetXM, this.targetZM) >= 0) return
    let lo = 0
    let hi = 1
    for (let step = 0; step < CLAMP_STEPS; step += 1) {
      const mid = (lo + hi) / 2
      const mx = ANCHOR_X + (this.targetXM - ANCHOR_X) * mid
      const mz = ANCHOR_Z + (this.targetZM - ANCHOR_Z) * mid
      if (islandShoreDistance(mx, mz) >= 0) lo = mid
      else hi = mid
    }
    this.targetXM = ANCHOR_X + (this.targetXM - ANCHOR_X) * lo
    this.targetZM = ANCHOR_Z + (this.targetZM - ANCHOR_Z) * lo
  }
}
