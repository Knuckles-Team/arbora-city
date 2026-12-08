/**
 * @file chase.ts
 * @description The vehicle chase and cockpit cameras of CITY-AVATAR-R010.3:
 * a spring arm follows the followed vehicle — 6 m for cars, 10 m for boats,
 * 18 m for planes and 14 m for helicopters, a quarter of the arm above the
 * anchor and an exponential lag with the 0.25 s time constant — the camera
 * input toggles the cockpit at the driver seat, and the sphere cast of
 * CITY-AVATAR-R010.2 pulls the arm in at walls. The vehicle poses come from
 * the injected data bus, so a data-driven bus attaches like any vehicle.
 * The pose buffer is written in place, so the per-frame path allocates
 * nothing (CITY-ARCH-R017).
 */
// spec: CITY-AVATAR-R010.3
import type { CameraPose } from '../cameraRig'
import type { SphereCast } from './street'
import { writeLookQuaternion } from './lookAt'

/** The vehicle classes the arm table keys on. */
export type ChaseVehicleKind = 'car' | 'boat' | 'plane' | 'heli'

/** One vehicle as the data bus answers it. */
export interface ChaseVehicle {
  readonly x: number
  readonly y: number
  readonly z: number
  /** Heading in radians, the planning camera's yaw: the facing is { cos, 0, sin }. */
  readonly yawRad: number
  readonly kind: ChaseVehicleKind
}

/** The data bus answering vehicle poses by entity id; the wiring rows connect it to the simulation fleet. */
export type VehicleBus = (entityId: string) => ChaseVehicle | undefined

export interface ChaseCameraOptions {
  /** The data bus the followed vehicle's pose comes from. */
  readonly bus: VehicleBus
  /** The sphere cast of CITY-AVATAR-R010.2; without one the arm never pulls in. */
  readonly cast?: SphereCast
}

/** The arm lengths the row states, by vehicle class, in metres. */
const ARM_M: Record<ChaseVehicleKind, number> = { car: 6, boat: 10, plane: 18, heli: 14 }
/** The arm's exponential lag: the anchor closes 1 - e^(-dt/250ms) of the gap per frame. */
const LAG_MS = 250
/** The driver seat's offset from the vehicle, in metres: forward, left and up. */
const SEAT_FORWARD_M = 0.5
const SEAT_LEFT_M = 0.35
const SEAT_UP_M = 1.2
/** The sphere cast radius the row states. */
const CAST_RADIUS_M = 0.2

/** The chase camera: one followed vehicle, one lagged anchor, one cockpit toggle. */
export class ChaseCamera {
  private readonly bus: VehicleBus
  private readonly cast: SphereCast | undefined
  private entityId: string | null = null
  /** True once the anchor has snapped to the followed vehicle at least once. */
  private snapped = false
  private cockpitOn = false
  /** The lagged anchor: the point the arm extends behind from and the camera looks at. */
  private anchorX = 0
  private anchorY = 0
  private anchorZ = 0
  /** The effective arm distance of the last update, in metres. */
  private distance = 0
  private eyeX = 0
  private eyeY = 0
  private eyeZ = 0
  private lookX = 0
  private lookY = 0
  private lookZ = 0
  /** The cast seam's buffers; written in place, never reallocated. */
  private readonly castOrigin: [number, number, number] = [0, 0, 0]
  private readonly castDir: [number, number, number] = [0, 0, 0]
  /** The pose buffer the getter returns; written in place, never reallocated. */
  private readonly poseOut: CameraPose = { position: [0, 0, 0], quaternion: [0, 0, 0, 1] }

  constructor(options: ChaseCameraOptions) {
    this.bus = options.bus
    this.cast = options.cast
  }

  /** The entity id the arm follows, or null before the first follow. */
  get followedId(): string | null {
    return this.entityId
  }

  /** True while the cockpit view is on. */
  get cockpit(): boolean {
    return this.cockpitOn
  }

  /** The effective arm distance of the last update, in metres. */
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

  /** Attaches the arm to the vehicle with this id; the first update snaps the anchor to it. */
  follow(entityId: string): void {
    this.entityId = entityId
    this.snapped = false
  }

  /** The camera input: toggles the cockpit view at the driver seat, placing the camera at once. */
  toggleCockpit(): void {
    this.cockpitOn = !this.cockpitOn
    if (this.entityId === null) return
    const vehicle = this.bus(this.entityId)
    if (vehicle !== undefined) this.place(vehicle)
  }

  /** Advances the arm by `dtMs`: the anchor lags toward the vehicle, then the camera is placed. */
  update(dtMs: number): void {
    if (this.entityId === null) return
    const vehicle = this.bus(this.entityId)
    if (vehicle === undefined) return
    if (!this.snapped) {
      this.snapped = true
      this.anchorX = vehicle.x
      this.anchorY = vehicle.y
      this.anchorZ = vehicle.z
    } else {
      const alpha = 1 - Math.exp(-dtMs / LAG_MS)
      this.anchorX += (vehicle.x - this.anchorX) * alpha
      this.anchorY += (vehicle.y - this.anchorY) * alpha
      this.anchorZ += (vehicle.z - this.anchorZ) * alpha
    }
    this.place(vehicle)
  }

  /** Writes the eye and look for the current view: the lagged arm, or the rigid driver seat. */
  private place(vehicle: ChaseVehicle): void {
    const facingX = Math.cos(vehicle.yawRad)
    const facingZ = Math.sin(vehicle.yawRad)
    if (this.cockpitOn) {
      // The seat: forward, left and up from the vehicle, rigid — no lag, no cast.
      // The left of a facing { cos, 0, sin } with the world up is { sin, 0, -cos }.
      this.eyeX = vehicle.x + facingX * SEAT_FORWARD_M + facingZ * SEAT_LEFT_M
      this.eyeY = vehicle.y + SEAT_UP_M
      this.eyeZ = vehicle.z + facingZ * SEAT_FORWARD_M - facingX * SEAT_LEFT_M
      // The cockpit looks along the facing: the look point is a metre ahead of the seat.
      this.lookX = this.eyeX + facingX
      this.lookY = this.eyeY
      this.lookZ = this.eyeZ + facingZ
      return
    }
    const arm = ARM_M[vehicle.kind]
    let distance = arm
    if (this.cast !== undefined) {
      // The cast runs from the anchor along the facing backwards at the row's radius.
      this.castOrigin[0] = this.anchorX
      this.castOrigin[1] = this.anchorY
      this.castOrigin[2] = this.anchorZ
      this.castDir[0] = -facingX
      this.castDir[1] = 0
      this.castDir[2] = -facingZ
      const hit = this.cast(this.castOrigin, this.castDir, CAST_RADIUS_M)
      if (hit !== null) distance = Math.min(arm, hit)
    }
    this.distance = distance
    this.eyeX = this.anchorX - facingX * distance
    this.eyeY = this.anchorY + arm / 4
    this.eyeZ = this.anchorZ - facingZ * distance
    this.lookX = this.anchorX
    this.lookY = this.anchorY
    this.lookZ = this.anchorZ
  }
}