// spec: CITY-RENDER-R003.1
/**
 * @file photo.ts
 * @description Photo mode is an explicit machine with a bounded free camera.
 * `PhotoModeMachine` has the states `Off`, `Composing` and `Capturing`, and
 * the events `Enter`, `Capture`, `CaptureDone` and `Exit`. `Enter` pauses the
 * clock and `Exit` restores the clock state it found. The free camera stays
 * within 150 m of the entry pose and 1 m above the terrain. Controls: field of
 * view 20 to 90 degrees, exposure minus 2 to plus 2 EV, a time-of-day override
 * that changes only the presentation, and a hide-HUD toggle. Caller chain:
 * input or `dispatch` -> `src/engine/core/actions.ts` ->
 * `PhotoModeMachine.transition`.
 */
import type { CityClockMachine, ClockState } from '../runtime/clock'

export type PhotoState = 'Off' | 'Composing' | 'Capturing'
export type PhotoEvent = { type: 'Enter' } | { type: 'Capture' } | { type: 'CaptureDone' } | { type: 'Exit' }

/** A world position in metres. */
export interface Vec3 {
  x: number
  y: number
  z: number
}

/** Raised for a state and event pair outside the four edges. */
export class IllegalPhotoTransition extends Error {
  readonly state: PhotoState
  readonly event: PhotoEvent['type']
  constructor(state: PhotoState, event: PhotoEvent['type']) {
    super(`IllegalPhotoTransition: ${event} in ${state}`)
    this.name = 'IllegalPhotoTransition'
    this.state = state
    this.event = event
  }
}

/** The free camera stays within this radius of the entry pose. */
export const CAMERA_RADIUS_M = 150
/** The free camera stays this far above the terrain. */
export const CAMERA_TERRAIN_CLEARANCE_M = 1
/** The field of view runs from 20 to 90 degrees. */
export const FOV_MIN_DEG = 20
export const FOV_MAX_DEG = 90
/** The exposure runs from minus 2 to plus 2 EV. */
export const EXPOSURE_MIN_EV = -2
export const EXPOSURE_MAX_EV = 2

/** The one transition table. */
const EDGES: Readonly<Record<string, PhotoState>> = Object.freeze({
  'Off:Enter': 'Composing',
  'Composing:Capture': 'Capturing',
  'Capturing:CaptureDone': 'Composing',
  'Composing:Exit': 'Off',
})

/** What the machine opens with. */
export interface PhotoModeOptions {
  /** The camera pose when photo mode opens. */
  camera: Vec3
  /** The terrain height under the camera, in metres. */
  terrainHeight: number
  /** The current field of view, degrees. */
  fov: number
  /** The current exposure, EV. */
  exposure: number
}

/** The photo mode machine. */
export class PhotoModeMachine {
  private state: PhotoState = 'Off'
  private readonly clock: CityClockMachine
  /** The clock state Enter found; Exit restores it. */
  private clockBeforeEnter: ClockState | null = null
  private camera: Vec3
  private readonly terrainHeight: number
  /** The entry pose the free camera is bounded by; null while Off. */
  private entryPose: Vec3 | null = null
  private fov: number
  private exposure: number
  /** The time-of-day override in game minutes; presentation only. */
  private timeOfDayMin: number | null = null
  private hudHidden = false

  constructor(clock: CityClockMachine, options: PhotoModeOptions) {
    this.clock = clock
    this.camera = { ...options.camera }
    this.terrainHeight = options.terrainHeight
    this.fov = options.fov
    this.exposure = options.exposure
  }

  /** The current photo state. */
  get photoState(): PhotoState {
    return this.state
  }

  /** The free camera position after the bounds. */
  get cameraPosition(): Vec3 {
    return { ...this.camera }
  }

  /** The field of view in degrees. */
  get fieldOfView(): number {
    return this.fov
  }

  /** The exposure in EV. */
  get exposureEV(): number {
    return this.exposure
  }

  /** The time-of-day override in game minutes, or none. */
  get timeOfDayOverride(): number | null {
    return this.timeOfDayMin
  }

  /** Whether the HUD is shown. */
  get hudVisible(): boolean {
    return !this.hudHidden
  }

  /**
   * Walk one event through the table. Any other pair raises
   * `IllegalPhotoTransition`. Enter pauses the clock and remembers the state
   * it found; Exit restores it.
   */
  transition(event: PhotoEvent): PhotoState {
    const next = EDGES[`${this.state}:${event.type}`]
    if (next === undefined) throw new IllegalPhotoTransition(this.state, event.type)
    if (event.type === 'Enter') {
      this.clockBeforeEnter = this.clock.state
      if (this.clock.state === 'Running') this.clock.transition({ type: 'Pause' })
      this.entryPose = { ...this.camera }
    }
    if (event.type === 'Exit') {
      const found = this.clockBeforeEnter
      if (found === 'Running' && this.clock.state === 'Paused') this.clock.transition({ type: 'Resume' })
      if (found === 'Paused' && this.clock.state === 'Running') this.clock.transition({ type: 'Pause' })
      this.clockBeforeEnter = null
      this.entryPose = null
    }
    this.state = next
    return next
  }

  /**
   * Move the free camera to `target`. It stops at 150 m of the entry pose and
   * 1 m above the terrain. While Off the camera does not move.
   */
  moveCamera(target: Vec3): Vec3 {
    if (this.state === 'Off' || this.entryPose === null) return { ...this.camera }
    const dx = target.x - this.entryPose.x
    const dy = target.y - this.entryPose.y
    const dz = target.z - this.entryPose.z
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
    let x = dx
    let y = dy
    let z = dz
    if (dist > CAMERA_RADIUS_M) {
      const scale = CAMERA_RADIUS_M / dist
      x *= scale
      y *= scale
      z *= scale
    }
    const floor = this.terrainHeight + CAMERA_TERRAIN_CLEARANCE_M
    this.camera = {
      x: this.entryPose.x + x,
      y: Math.max(this.entryPose.y + y, floor),
      z: this.entryPose.z + z,
    }
    return { ...this.camera }
  }

  /** Set the field of view; 20 to 90 degrees, any other value refuses. */
  setFov(deg: number): boolean {
    if (deg < FOV_MIN_DEG || deg > FOV_MAX_DEG) return false
    this.fov = deg
    return true
  }

  /** Set the exposure; minus 2 to plus 2 EV, any other value refuses. */
  setExposure(ev: number): boolean {
    if (ev < EXPOSURE_MIN_EV || ev > EXPOSURE_MAX_EV) return false
    this.exposure = ev
    return true
  }

  /** A time-of-day override in game minutes; it changes only the presentation. */
  setTimeOfDayOverride(minutes: number | null): void {
    this.timeOfDayMin = minutes
  }

  /** Flip the hide-HUD toggle; returns whether the HUD is now hidden. */
  toggleHud(): boolean {
    this.hudHidden = !this.hudHidden
    return this.hudHidden
  }
}
