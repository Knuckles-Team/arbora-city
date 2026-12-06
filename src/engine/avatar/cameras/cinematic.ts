/**
 * @file cinematic.ts
 * @description The cinematic camera machine of CITY-AVATAR-R010.4: states
 * `Off` and `Playing`, events `Play`, `Stop` and `End`, the three edges, and
 * every other pair raised as `IllegalCinematicTransition`. `Play { path }`
 * runs the spline — the position interpolating linearly and the orientation
 * slerping between neighbouring keys — at the keys' durations; past the last
 * duration the machine sends `End` itself, and any input sends `Stop`.
 * Reduced motion refuses `Play` with `REDUCED_MOTION`, and a path outside
 * 1 through `MAX_CINEMATIC_KEYS` keys refuses `CINEMATIC_PATH_TOO_LONG`;
 * both refusals move nothing. The pose buffer is written in place, so the
 * machine never allocates once it runs (CITY-ARCH-R017).
 */
// spec: CITY-AVATAR-R010.4
import type { CameraPose } from '../cameraRig'

/** The two states of the machine. */
export type CinematicState = 'Off' | 'Playing'
/** The three events of the machine. */
export type CinematicEvent = 'Play' | 'Stop' | 'End'

/** Raised for any state and event pair outside the three edges. */
export class IllegalCinematicTransition extends Error {
  readonly state: CinematicState
  readonly event: CinematicEvent
  constructor(state: CinematicState, event: CinematicEvent) {
    super(`IllegalCinematicTransition: ${event} in ${state}`)
    this.name = 'IllegalCinematicTransition'
    this.state = state
    this.event = event
  }
}

/** The refusal while reduced motion is on: `Play` moves nothing. */
export const REDUCED_MOTION = 'REDUCED_MOTION'
/** The refusal of a path outside 1 through MAX_CINEMATIC_KEYS keys. */
export const CINEMATIC_PATH_TOO_LONG = 'CINEMATIC_PATH_TOO_LONG'
/** The key count the row states: a path carries up to this many keys. */
export const MAX_CINEMATIC_KEYS = 16

/** One key of the path: the pose the playhead reaches, and the milliseconds
 * the playhead spends leaving it for the next key. */
export interface CinematicKey {
  readonly pose: CameraPose
  readonly durationMs: number
}

/** The path: 1 through MAX_CINEMATIC_KEYS keys. */
export type CinematicPath = readonly CinematicKey[]

/** The result of `Play`: accepted, or a named refusal that moved nothing. */
export type CinematicPlayResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: typeof REDUCED_MOTION | typeof CINEMATIC_PATH_TOO_LONG }

const EDGES: Readonly<Record<string, CinematicState>> = Object.freeze({
  'Off:Play': 'Playing',
  'Playing:Stop': 'Off',
  'Playing:End': 'Off',
})

function normalizeQuat(q: readonly [number, number, number, number]): [number, number, number, number] {
  const len = Math.hypot(q[0], q[1], q[2], q[3])
  if (len === 0) return [0, 0, 0, 1]
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len]
}

/** Writes the slerp of `from` toward `to` (shortest arc) into `out`. */
function slerpInto(
  out: [number, number, number, number],
  from: readonly [number, number, number, number],
  to: readonly [number, number, number, number],
  t: number,
): void {
  let dot = from[0] * to[0] + from[1] * to[1] + from[2] * to[2] + from[3] * to[3]
  let tx = to[0]
  let ty = to[1]
  let tz = to[2]
  let tw = to[3]
  if (dot < 0) {
    dot = -dot
    tx = -tx
    ty = -ty
    tz = -tz
    tw = -tw
  }
  if (dot > 0.9999) {
    // Almost the same orientation: normalize the linear blend.
    const x = from[0] + (tx - from[0]) * t
    const y = from[1] + (ty - from[1]) * t
    const z = from[2] + (tz - from[2]) * t
    const w = from[3] + (tw - from[3]) * t
    const len = Math.hypot(x, y, z, w) || 1
    out[0] = x / len
    out[1] = y / len
    out[2] = z / len
    out[3] = w / len
    return
  }
  const theta0 = Math.acos(Math.min(1, dot))
  const theta = theta0 * t
  const sinTheta0 = Math.sin(theta0)
  const s0 = Math.sin(theta0 - theta) / sinTheta0
  const s1 = Math.sin(theta) / sinTheta0
  const q = normalizeQuat([
    from[0] * s0 + tx * s1,
    from[1] * s0 + ty * s1,
    from[2] * s0 + tz * s1,
    from[3] * s0 + tw * s1,
  ])
  out[0] = q[0]
  out[1] = q[1]
  out[2] = q[2]
  out[3] = q[3]
}

/** Writes the blend of `from` toward `to` into `out`: position linear, orientation slerp. */
function blendInto(out: CameraPose, from: CameraPose, to: CameraPose, t: number): void {
  for (let i = 0; i < 3; i += 1) {
    out.position[i] = from.position[i] + (to.position[i] - from.position[i]) * t
  }
  slerpInto(out.quaternion, from.quaternion, to.quaternion, t)
}

function writePose(out: CameraPose, pose: CameraPose): void {
  for (let i = 0; i < 3; i += 1) out.position[i] = pose.position[i]
  out.quaternion[0] = pose.quaternion[0]
  out.quaternion[1] = pose.quaternion[1]
  out.quaternion[2] = pose.quaternion[2]
  out.quaternion[3] = pose.quaternion[3]
}

/** The machine: one state at a time, one edge per event, refusals move nothing. */
export class CinematicMachine {
  private current: CinematicState = 'Off'
  private readonly reducedMotion: boolean
  private path: CinematicPath = []
  private elapsedMs = 0
  private totalMs = 0
  /** The pose buffer the getter returns; written in place, never reallocated. */
  private readonly poseOut: CameraPose = { position: [0, 0, 0], quaternion: [0, 0, 0, 1] }

  constructor(options: { readonly reducedMotion?: boolean } = {}) {
    this.reducedMotion = options.reducedMotion ?? false
  }

  get state(): CinematicState {
    return this.current
  }

  /** The run's pose: null before the first Play, else the pose playback reached. */
  get pose(): CameraPose | null {
    return this.path.length === 0 ? null : this.poseOut
  }

  /** Applies the edge table: the refusal or the result of the event. */
  transition(event: CinematicEvent, path?: CinematicPath): CinematicPlayResult | undefined {
    const to = EDGES[`${this.current}:${event}`]
    if (to === undefined) throw new IllegalCinematicTransition(this.current, event)
    if (event === 'Play') {
      // spec: CITY-AVATAR-R010.4 — the refusals move nothing.
      if (this.reducedMotion) return { ok: false, error: REDUCED_MOTION }
      if (path === undefined || path.length === 0 || path.length > MAX_CINEMATIC_KEYS) {
        return { ok: false, error: CINEMATIC_PATH_TOO_LONG }
      }
      this.path = path
      this.elapsedMs = 0
      this.totalMs = 0
      for (const key of path) this.totalMs += key.durationMs
      this.current = 'Playing'
      this.syncPose()
      return { ok: true }
    }
    // spec: CITY-AVATAR-R010.4 — Stop and End land the pose where the playhead reached.
    this.syncPose()
    this.current = to
    return undefined
  }

  /** Any input sends Stop; while Off it does nothing. */
  input(): void {
    if (this.current === 'Playing') this.transition('Stop')
  }

  /** Advances the playhead; past the last duration the machine sends End itself. */
  update(dtMs: number): void {
    if (this.current !== 'Playing') return
    this.elapsedMs += dtMs
    if (this.elapsedMs >= this.totalMs) {
      this.transition('End')
      return
    }
    this.syncPose()
  }

  /** Writes the pose at the playhead into the buffer: between neighbouring
   * keys the position interpolates linearly and the orientation slerps; the
   * last key holds for its duration. */
  private syncPose(): void {
    const t = Math.max(0, Math.min(this.elapsedMs, this.totalMs))
    let acc = 0
    for (let index = 0; index < this.path.length; index += 1) {
      const key = this.path[index]
      if (key === undefined) break
      const next = this.path[index + 1]
      if (next === undefined) {
        writePose(this.poseOut, key.pose)
        return
      }
      if (t <= acc + key.durationMs) {
        const f = key.durationMs <= 0 ? 1 : (t - acc) / key.durationMs
        blendInto(this.poseOut, key.pose, next.pose, Math.max(0, Math.min(1, f)))
        return
      }
      acc += key.durationMs
    }
    const last = this.path[this.path.length - 1]
    if (last !== undefined) writePose(this.poseOut, last.pose)
  }
}