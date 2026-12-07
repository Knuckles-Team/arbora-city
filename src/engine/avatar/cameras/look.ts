/**
 * @file look.ts
 * @description The look module of CITY-AVATAR-R017: the frame's look input
 * turns the view at the source's rate and unit — the gamepad's normalized
 * axes through the 1.6 response curve at π rad/s full deflection, the
 * touch drag at the same rate without a curve, the mouse's radians through
 * R012's sensitivity untouched — with the sign convention of the locked
 * pointer look: +x turns right (yaw decreases) and +y looks down (pitch
 * decreases). Smoothing is the exact exponential 1 - exp(-dt/tau), so a
 * time constant covers the same fraction of any step whatever the frame
 * split, and 0 snaps the view onto the target in one step. The yaw wraps
 * into (-π, π] on target and view with shortest-path easing, and the pitch
 * target clamps at 89π/180 before the ease. The state is written in place
 * and returned, so the per-frame path allocates nothing (CITY-ARCH-R017).
 */
// spec: CITY-AVATAR-R017
import type { InputSource } from '../inputSystem'

/** The smoothing range's upper bound in seconds; 0 is the default, snappy. */
export const LOOK_SMOOTHING_MAX_S = 0.12
/** The gamepad response curve's power: sign(v)·|v|^1.6. */
export const GAMEPAD_LOOK_POWER = 1.6
/** The rate a full gamepad or touch deflection turns at: half a revolution per second. */
export const GAMEPAD_LOOK_RATE_RAD_PER_S = Math.PI
/** The pitch limit in radians: the view never exceeds 89 degrees. */
export const LOOK_PITCH_LIMIT_RAD = (89 * Math.PI) / 180

/**
 * One frame's look input: the camera vector `inputSystem.poll()` wrote and
 * the device that wrote it. `InputState` satisfies this shape.
 */
export interface LookInput {
  readonly camera: { readonly x: number; readonly y: number }
  readonly source: InputSource
}

/** The mutable look state: the view and the targets, advanced in place by `lookStep`. */
export interface LookState {
  /** The smoothing time constant in seconds, 0 through LOOK_SMOOTHING_MAX_S. */
  smoothingS: number
  /** The current view pitch in radians, within ±LOOK_PITCH_LIMIT_RAD. */
  pitchRad: number
  /** The current view yaw in radians, wrapped into (-π, π]. */
  yawRad: number
  /** The target pitch in radians, clamped to ±LOOK_PITCH_LIMIT_RAD before the ease. */
  targetPitchRad: number
  /** The target yaw in radians, wrapped into (-π, π]. */
  targetYawRad: number
}

function clamp(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value
}

/** Wraps an angle into (-π, π]: the planning camera's convention. */
function wrapPi(angle: number): number {
  const tau = Math.PI * 2
  let wrapped = angle % tau
  if (wrapped > Math.PI) wrapped -= tau
  if (wrapped <= -Math.PI) wrapped += tau
  return wrapped
}

/** The gamepad response curve: sign(v)·|v|^1.6, the row giving the curve to the gamepad alone. */
function responseCurve(value: number): number {
  return Math.sign(value) * Math.abs(value) ** GAMEPAD_LOOK_POWER
}

/** Creates the look state; the smoothing constant clamps into [0, 0.12] seconds, 0 by default. */
export function createLookState(smoothingS = 0): LookState {
  return {
    smoothingS: clamp(smoothingS, 0, LOOK_SMOOTHING_MAX_S),
    pitchRad: 0,
    yawRad: 0,
    targetPitchRad: 0,
    targetYawRad: 0,
  }
}

/**
 * Advances one frame of look and returns the same state object: the radian
 * targets accumulate the input, the pitch target clamps before the ease and
 * the yaw wraps into (-π, π], then the view eases toward the targets with
 * the exact exponential alpha = 1 - exp(-dt/tau). A non-positive frame
 * advances the smoothing by zero while the radian targets still accumulate.
 */
export function lookStep(state: LookState, input: LookInput, dtMs: number): LookState {
  const dt = dtMs > 0 ? dtMs / 1000 : 0
  const { x, y } = input.camera
  const source = input.source
  // The gamepad's normalized axes pass the 1.6 curve; the touch drag is the
  // same rate without a curve; keyboard and none carry the mouse radians
  // inputSystem already scaled by LOOK_SENSITIVITY, untouched.
  const turnsAtRate = source === 'gamepad' || source === 'touch'
  const scaledX = source === 'gamepad' ? responseCurve(x) : x
  const scaledY = source === 'gamepad' ? responseCurve(y) : y
  // The locked pointer look's signs: +x turns right (yaw decreases) and
  // +y looks down (pitch decreases).
  const deltaYaw = turnsAtRate ? scaledX * GAMEPAD_LOOK_RATE_RAD_PER_S * dt : x
  const deltaPitch = turnsAtRate ? scaledY * GAMEPAD_LOOK_RATE_RAD_PER_S * dt : y
  state.targetYawRad = wrapPi(state.targetYawRad - deltaYaw)
  // The pitch target clamps before the ease, so the view never exceeds 89
  // degrees and a reversal leaves no catch-up lag.
  state.targetPitchRad = clamp(
    state.targetPitchRad - deltaPitch,
    -LOOK_PITCH_LIMIT_RAD,
    LOOK_PITCH_LIMIT_RAD,
  )
  if (dt > 0) {
    if (state.smoothingS === 0) {
      // Smoothing 0 snaps the view onto the target in one step: the
      // caller runs poll -> lookStep -> rig.update in the same frame.
      state.pitchRad = state.targetPitchRad
      state.yawRad = state.targetYawRad
    } else {
      // The exact exponential: the remaining gap is multiplied by
      // exp(-dt/tau) each frame, so the covered fraction depends only on
      // the total time, never on the frame split.
      const alpha = 1 - Math.exp(-dt / state.smoothingS)
      state.pitchRad = clamp(
        state.pitchRad + (state.targetPitchRad - state.pitchRad) * alpha,
        -LOOK_PITCH_LIMIT_RAD,
        LOOK_PITCH_LIMIT_RAD,
      )
      // The yaw ease follows the shortest angular path, so a continuous
      // turn crossing the wrap seam stays continuous.
      const gap = wrapPi(state.targetYawRad - state.yawRad)
      state.yawRad = wrapPi(state.yawRad + gap * alpha)
    }
  }
  return state
}
