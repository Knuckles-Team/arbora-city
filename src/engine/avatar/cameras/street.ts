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
import { writeLookQuaternion } from './lookAt'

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
