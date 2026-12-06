/**
 * @file cameraRig.ts
 * @description Camera transitions never pop (CITY-AVATAR-R002): a mode
 * change tweens the position linearly and the orientation by quaternion
 * slerp, both with ease-in-out; into or out of Interior the transition
 * fades out, swaps the scene and fades in; a request during a tween
 * queues and starts when the tween ends. The rig owns its pose: the render
 * loop reads it, nothing writes it but `update`.
 */
// spec: CITY-AVATAR-R002
// spec: CITY-ACCESS-R001.1
import type { MotionPolicy } from '../access/motion'

/** A camera pose: the position in metres and the orientation as a quaternion [x, y, z, w]. */
export interface CameraPose {
  position: [number, number, number]
  quaternion: [number, number, number, number]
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
}

/** A request made while a tween runs: it starts, from wherever the camera
 * then is, when the active tween ends. */
interface QueuedRequest {
  to: CameraPose
  durationMs: number
  fade: boolean
  onSwap?: () => void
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
 * fade: `fadeMs` in total, half out and half in, the pose landing at the swap. */
export function createCameraRig(initial: CameraPose, policy?: MotionPolicy): CameraRig {
  const current = clonePose(initial)
  current.quaternion = normalizeQuat(current.quaternion)
  let fade = 1
  let active: Tween | null = null
  const queue: QueuedRequest[] = []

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
    }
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
      }
      if (active) queue.push(request)
      else startRequest(request)
    },
    update(dtMs: number): void {
      if (!active) return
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
