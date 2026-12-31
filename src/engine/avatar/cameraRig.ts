/**
 * @file cameraRig.ts
 * @description Camera transitions never pop (CITY-AVATAR-R002): a mode
 * change tweens the position linearly and the orientation by quaternion
 * slerp, both with ease-in-out; into or out of Interior the transition
 * fades out, swaps the scene and fades in; a request during a tween
 * queues and starts when the tween ends. The rig owns its pose: the render
 * loop reads it, nothing writes it but `update`. Under CITY-AVATAR-R010.5
 * the rig optionally reads a `CameraSource` each frame: it drives the
 * planning, street and chase cameras, selects one by the avatar mode and
 * the cinematic state, tweens mode changes onto the live camera pose, and
 * lets a cinematic pose override everything at once.
 */
// spec: CITY-AVATAR-R002
// spec: CITY-ACCESS-R001.1
// spec: CITY-AVATAR-R010.5
import type { MotionPolicy } from '../access/motion'
import type { AvatarMode } from './mode'
import { PlanningCamera } from './cameras/planning'
import { StreetCamera, type StreetAvatar } from './cameras/street'
import { ChaseCamera, type ChaseVehicle } from './cameras/chase'

/** A camera pose: the position in metres and the orientation as a quaternion [x, y, z, w]. */
export interface CameraPose {
  position: [number, number, number]
  quaternion: [number, number, number, number]
}

/** The chase target the source answers: the entity id and the pose (CITY-AVATAR-R010.5). */
export interface ChaseTarget {
  readonly entityId: string
  readonly pose: ChaseVehicle
}

/** The world the rig reads each frame to select its camera (CITY-AVATAR-R010.5). */
export interface CameraSource {
  /** The avatar's current mode. */
  mode(): AvatarMode
  /** The street camera's avatar: standing on the ground plane, facing cos/sin yaw. */
  avatar(): StreetAvatar
  /** The chase camera's followed vehicle, or nothing while none is followed. */
  vehicle(): ChaseTarget | undefined
  /** The cinematic pose while the cinematic machine plays; null when it does not. */
  cinematic(): CameraPose | null
}

export interface TweenOptions {
  /** A fade transition (into or out of Interior): fade out, swap, fade in. */
  fade?: boolean
  /** Called at the swap moment of a fade transition, under a fully faded screen. */
  onSwap?: () => void
}

export interface CameraRig {
  /** The current pose. Owned by the rig: read it, never mutate it. */
  readonly pose: CameraPose
  /** Screen visibility: 1 shows the scene, 0 is fully faded out. */
  readonly fade: number
  /** True while a tween or a queued request is active. */
  readonly tweening: boolean
  /** Starts a tween at once, or queues it while one is active. */
  tweenTo(pose: CameraPose, durationMs: number, options?: TweenOptions): void
  /** Advances the active tween by `dtMs` milliseconds. */
  update(dtMs: number): void
}

interface Tween {
  from: CameraPose
  to: CameraPose
  durationMs: number
  elapsedMs: number
  fade: boolean
  onSwap?: () => void
  swapped: boolean
  /** True when the target re-reads the selected camera's live pose each frame (CITY-AVATAR-R010.5). */
  retarget: boolean
}

/** A request made while a tween runs: it starts, from wherever the camera
 * then is, when the active tween ends. */
interface QueuedRequest {
  to: CameraPose
  durationMs: number
  fade: boolean
  onSwap?: () => void
  /** True for a mode change: the target re-reads the live pose from the start (CITY-AVATAR-R010.5). */
  retarget: boolean
}

/** The mode-change tween durations in milliseconds, by pair; the R002 numbers. */
const MODE_TWEEN_MS: Readonly<Record<string, number>> = {
  'Overview>Street': 1000,
  'Street>Overview': 1000,
  'Street>FirstPerson': 500,
  'FirstPerson>Street': 500,
}
/** Any pair with Vehicle tweens over the row's 0.8 s. */
const VEHICLE_TWEEN_MS = 800
/** Any pair with Interior fades over the row's 0.3 s per phase. */
const INTERIOR_FADE_MS = 300

// spec: CITY-AVATAR-R010.5 — the pair's transition: a fade or a tween length.
function modeTransition(from: AvatarMode, to: AvatarMode): { fade: boolean; ms: number } {
  if (from === 'Interior' || to === 'Interior') return { fade: true, ms: INTERIOR_FADE_MS }
  if (from === 'Vehicle' || to === 'Vehicle') return { fade: false, ms: VEHICLE_TWEEN_MS }
  return { fade: false, ms: MODE_TWEEN_MS[`${from}>${to}`] ?? 500 }
}

/** Ease-in-out (smoothstep): no speed at either end, fastest in the middle. */
function easeInOut(t: number): number {
  return t * t * (3 - 2 * t)
}

function normalizeQuat(q: readonly [number, number, number, number]): [number, number, number, number] {
  const len = Math.hypot(q[0], q[1], q[2], q[3])
  if (len === 0) return [0, 0, 0, 1]
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len]
}

/** Slerps `from` toward `to` (shortest arc) into `out`, both unit quaternions. */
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

function clonePose(pose: CameraPose): CameraPose {
  return {
    position: [pose.position[0], pose.position[1], pose.position[2]],
    quaternion: [pose.quaternion[0], pose.quaternion[1], pose.quaternion[2], pose.quaternion[3]],
  }
}

/** Creates a rig holding `initial`; `update` drives every tween of CITY-AVATAR-R002. Under a
 * reduced-motion policy (CITY-ACCESS-R001.1) every positive-length request becomes the row's
 * fade: `fadeMs` in total, half out and half in, the pose landing at the swap. Under
 * CITY-AVATAR-R010.5 an optional `source` selects the camera each frame: the rig drives the
 * planning, street and chase cameras, tweens mode changes onto the live camera pose, and a
 * cinematic pose overrides everything at once. Without a source the rig behaves as R002 built it. */
export function createCameraRig(initial: CameraPose, seed: number, policy?: MotionPolicy, source?: CameraSource): CameraRig {
  const current = clonePose(initial)
  current.quaternion = normalizeQuat(current.quaternion)
  let fade = 1
  let active: Tween | null = null
  const queue: QueuedRequest[] = []

  // spec: CITY-AVATAR-R010.5 — the source-driven cameras and the mode memory.
  const planning = source !== undefined ? new PlanningCamera(seed) : null
  const street = source !== undefined ? new StreetCamera() : null
  let lastMode: AvatarMode | null = null
  let vehicleId: string | null = null
  let vehiclePose: ChaseVehicle | undefined
  let chaseFollowed: string | null = null
  const chase =
    source !== undefined
      ? new ChaseCamera({
          bus: (id: string): ChaseVehicle | undefined => (id === vehicleId ? vehiclePose : undefined),
        })
      : null

  function landOn(to: CameraPose): void {
    current.position[0] = to.position[0]
    current.position[1] = to.position[1]
    current.position[2] = to.position[2]
    current.quaternion[0] = to.quaternion[0]
    current.quaternion[1] = to.quaternion[1]
    current.quaternion[2] = to.quaternion[2]
    current.quaternion[3] = to.quaternion[3]
  }

  function startRequest(request: QueuedRequest): void {
    active = {
      from: clonePose(current),
      to: request.to,
      durationMs: request.durationMs,
      elapsedMs: 0,
      fade: request.fade,
      onSwap: request.onSwap,
      swapped: false,
      retarget: request.retarget,
    }
  }

  // spec: CITY-AVATAR-R010.5 — the pose the selected camera holds this frame,
  // or null when no camera is selected: Interior selects none, and the cinematic
  // pose overrides every mode.
  function selectedPose(): CameraPose | null {
    if (source === undefined || planning === null || street === null || chase === null) return null
    const cinematic = source.cinematic()
    if (cinematic !== null) return cinematic
    const mode = source.mode()
    if (mode === 'Interior') return null
    if (mode === 'Overview') return planning.pose
    if (mode === 'Vehicle') return chase.pose
    return street.pose // Street and FirstPerson
  }

  /** Writes a pose into another in place; the per-frame path allocates nothing. */
  function writePoseInto(out: CameraPose, from: CameraPose): void {
    out.position[0] = from.position[0]
    out.position[1] = from.position[1]
    out.position[2] = from.position[2]
    out.quaternion[0] = from.quaternion[0]
    out.quaternion[1] = from.quaternion[1]
    out.quaternion[2] = from.quaternion[2]
    out.quaternion[3] = from.quaternion[3]
  }

  /** Drives the source's cameras for this frame. */
  function driveCameras(dtMs: number): void {
    if (source === undefined || street === null || chase === null) return
    const target = source.vehicle()
    vehicleId = target?.entityId ?? null
    vehiclePose = target?.pose
    if (target !== undefined && target.entityId !== chaseFollowed) {
      chase.follow(target.entityId)
      chaseFollowed = target.entityId
    }
    const mode = source.mode()
    street.update(dtMs, source.avatar(), mode === 'FirstPerson' ? 'FirstPerson' : 'Street')
    chase.update(dtMs)
  }

  /** Starts the mode-change tween for a pair: a fade or a tween, under the policy. */
  function startModeTransition(from: AvatarMode, to: AvatarMode): void {
    const pair = modeTransition(from, to)
    let ms = pair.ms
    let fade = pair.fade
    if (policy !== undefined && policy.reducedMotion) {
      // spec: CITY-ACCESS-R001.1 — under reduced motion a mode tween becomes
      // the policy's fade, half out and half in.
      ms = policy.fadeMs / 2
      fade = true
    }
    const request: QueuedRequest = {
      to: clonePose(selectedPose() ?? current),
      durationMs: ms,
      fade,
      retarget: true,
    }
    if (active) queue.push(request)
    else startRequest(request)
  }

  function finish(): void {
    active = null
    const next = queue.shift()
    if (next) startRequest(next)
  }

  function applyMove(tween: Tween): void {
    const t = Math.min(1, tween.elapsedMs / tween.durationMs)
    const e = easeInOut(t)
    for (let i = 0; i < 3; i += 1) {
      current.position[i] = tween.from.position[i] + (tween.to.position[i] - tween.from.position[i]) * e
    }
    slerpInto(current.quaternion, tween.from.quaternion, tween.to.quaternion, e)
    fade = 1
  }

  function applyFade(tween: Tween): void {
    if (tween.elapsedMs < tween.durationMs) {
      // Fade out: the scene stays put under a darkening screen.
      fade = 1 - easeInOut(tween.elapsedMs / tween.durationMs)
      return
    }
    if (!tween.swapped) {
      tween.swapped = true
      landOn(tween.to)
      if (tween.onSwap) tween.onSwap()
    }
    fade = easeInOut(Math.min(1, (tween.elapsedMs - tween.durationMs) / tween.durationMs))
  }

  return {
    get pose(): CameraPose {
      return current
    },
    get fade(): number {
      return fade
    },
    get tweening(): boolean {
      return active !== null || queue.length > 0
    },
    tweenTo(pose: CameraPose, durationMs: number, options: TweenOptions = {}): void {
      const to: CameraPose = {
        position: [pose.position[0], pose.position[1], pose.position[2]],
        quaternion: normalizeQuat(pose.quaternion),
      }
      if (durationMs <= 0) {
        // A zero-length request applies at once, behind the current screen state.
        landOn(to)
        if (options.fade === true) {
          fade = 1
          if (options.onSwap) options.onSwap()
        }
        return
      }
      const request: QueuedRequest = {
        to,
        // spec: CITY-ACCESS-R001.1 — under reduced motion the requested length
        // gives way to the row's fade, half out and half in.
        durationMs: policy !== undefined && policy.reducedMotion ? policy.fadeMs / 2 : durationMs,
        fade: (policy !== undefined && policy.reducedMotion) || options.fade === true,
        onSwap: options.onSwap,
        retarget: false,
      }
      if (active) queue.push(request)
      else startRequest(request)
    },
    update(dtMs: number): void {
      // spec: CITY-AVATAR-R010.5 — the source selects the camera each frame.
      if (source !== undefined) {
        const cinematic = source.cinematic()
        if (cinematic !== null) {
          // The override: at once, abandoning any tween and queue; the screen
          // shows the cinematic; the mode is tracked silently so the exit
          // follows at once.
          active = null
          queue.length = 0
          fade = 1
          lastMode = source.mode()
          writePoseInto(current, cinematic)
          return
        }
        driveCameras(dtMs)
        const mode = source.mode()
        if (lastMode === null) {
          // The first update adopts the mode and its camera at once.
          lastMode = mode
          const pose = selectedPose()
          if (pose !== null) writePoseInto(current, pose)
        } else if (mode !== lastMode) {
          const from = lastMode
          lastMode = mode
          startModeTransition(from, mode)
        } else if (active === null) {
          // Follow: the rig writes the selected camera's pose at once. Interior
          // selects no camera, so the pose holds through it.
          const pose = selectedPose()
          if (pose !== null) writePoseInto(current, pose)
        }
      }
      if (!active) return
      if (active.retarget) {
        // The target re-reads the live camera pose each frame, so the tween
        // lands exactly on the camera it blends into and the follow begins
        // without a pop.
        const target = selectedPose()
        if (target !== null) writePoseInto(active.to, target)
      }
      active.elapsedMs += dtMs
      if (active.fade) {
        applyFade(active)
        if (active.elapsedMs >= active.durationMs * 2) {
          fade = 1
          finish()
        }
        return
      }
      applyMove(active)
      if (active.elapsedMs >= active.durationMs) {
        landOn(active.to) // land exactly on the target, free of float drift
        finish()
      }
    },
  }
}
