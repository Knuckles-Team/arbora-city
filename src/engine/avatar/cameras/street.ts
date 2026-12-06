/**
 * @file street.ts
 * @description The third-person street camera of CITY-AVATAR-R010.2: in
 * `Street` the camera sits 4.5 m behind the avatar and 1.6 m up, looking at
 * the point 1.5 m above its feet, and a 0.2 m radius sphere cast from the
 * look point pulls the camera in and eases it back over 0.3 s. `FirstPerson`
 * puts the camera at the 1.6 m eye looking along the avatar's facing. The
 * pose buffer is written in place, so the per-frame path allocates nothing
 * (CITY-ARCH-R017).
 */
// spec: CITY-AVATAR-R010.2
import type { CameraPose } from '../cameraRig'

/** The street camera's geometry the row states. */
const STREET_DISTANCE_M = 4.5
const CAMERA_HEIGHT_M = 1.6
const LOOK_HEIGHT_M = 1.5
const CAST_RADIUS_M = 0.2
const EASE_BACK_MS = 300

/** The sphere cast seam: the sphere centre's travel before contact, or null when clear. */
export type SphereCast = (origin: readonly number[], dir: readonly number[], radius: number) => number | null

export interface StreetCameraOptions {
  /** The cast answering for the collision world of CITY-AVATAR-R009.1; without one the camera never pulls in. */
  readonly cast?: SphereCast
}

/** The avatar the street camera follows, standing on the ground plane. */
export interface StreetAvatar {
  readonly x: number
  readonly z: number
  readonly yawRad: number
}

/** The two placements this camera serves. */
export type StreetMode = 'Street' | 'FirstPerson'

/** Ease-in-out (smoothstep), as the rig's tweens use. */
function easeInOut(t: number): number {
  return t * t * (3 - 2 * t)
}

/** Writes the quaternion that looks from the eye at the target, the camera's -Z forward. */
function writeLookQuaternion(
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

/** The street camera: one avatar, one sphere cast, one ease back. */
export class StreetCamera {
  private readonly cast: SphereCast | undefined
  private distance = STREET_DISTANCE_M
  /** The distance the pull-in left when the obstruction cleared. */
  private pulled = STREET_DISTANCE_M
  private easeElapsedMs = 0
  private eyeX = 0
  private eyeY = CAMERA_HEIGHT_M
  private eyeZ = 0
  private lookX = 0
  private lookY = LOOK_HEIGHT_M
  private lookZ = 0
  /** The cast seam's buffers; written in place, never reallocated. */
  private readonly castOrigin: [number, number, number] = [0, 0, 0]
  private readonly castDir: [number, number, number] = [0, 0, 0]
  /** The pose buffer the getter returns; written in place, never reallocated. */
  private readonly poseOut: CameraPose = { position: [0, 0, 0], quaternion: [0, 0, 0, 1] }

  constructor(options: StreetCameraOptions = {}) {
    this.cast = options.cast
  }

  /** The current distance behind the avatar in metres. */
  get distanceM(): number {
    return this.distance
  }

  /** The current pose, written in place. */
  get pose(): CameraPose {
    this.poseOut.position[0] = this.eyeX
    this.poseOut.position[1] = this.eyeY
    this.poseOut.position[2] = this.eyeZ
    writeLookQuaternion(this.poseOut.quaternion, this.eyeX, this.eyeY, this.eyeZ, this.lookX, this.lookY, this.lookZ)
    return this.poseOut
  }

  /** Places the camera for the avatar now: the street placement with its cast and ease, or the eye. */
  update(dtMs: number, avatar: StreetAvatar, mode: StreetMode): void {
    const facingX = Math.cos(avatar.yawRad)
    const facingZ = Math.sin(avatar.yawRad)
    if (mode === 'FirstPerson') {
      // The eye: 1.6 m above the feet, looking along the facing.
      this.eyeX = avatar.x
      this.eyeY = CAMERA_HEIGHT_M
      this.eyeZ = avatar.z
      this.lookX = avatar.x + facingX
      this.lookY = CAMERA_HEIGHT_M
      this.lookZ = avatar.z + facingZ
      return
    }
    // The look point: 1.5 m above the feet.
    this.lookX = avatar.x
    this.lookY = LOOK_HEIGHT_M
    this.lookZ = avatar.z
    if (this.cast !== undefined) {
      this.castOrigin[0] = this.lookX
      this.castOrigin[1] = this.lookY
      this.castOrigin[2] = this.lookZ
      this.castDir[0] = -facingX
      this.castDir[1] = 0
      this.castDir[2] = -facingZ
      const hit = this.cast(this.castOrigin, this.castDir, CAST_RADIUS_M)
      if (hit !== null) {
        // A hit pulls in at once, overriding any ease.
        this.distance = Math.min(STREET_DISTANCE_M, hit)
        this.pulled = this.distance
        this.easeElapsedMs = 0
      } else if (this.distance < STREET_DISTANCE_M) {
        // Clear: ease back from where the pull-in left it.
        this.easeElapsedMs = Math.min(EASE_BACK_MS, this.easeElapsedMs + dtMs)
        const t = easeInOut(this.easeElapsedMs / EASE_BACK_MS)
        this.distance = this.pulled + (STREET_DISTANCE_M - this.pulled) * t
      }
    }
    this.eyeX = avatar.x - facingX * this.distance
    this.eyeY = CAMERA_HEIGHT_M
    this.eyeZ = avatar.z - facingZ * this.distance
  }
}
