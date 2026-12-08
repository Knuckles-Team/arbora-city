/**
 * @file look.test.ts
 * @description CITY-AVATAR-R017: the pitch never exceeds 89 degrees and
 * pins at exactly 89π/180, the yaw stays inside (-π, π] and wraps across
 * the seam continuously, a smoothing of 0.06 s covers exactly 1 - e⁻¹ of
 * a step in 0.06 s whatever the frame split while 0 snaps in one step, a
 * gamepad axis of 0.5 turns at 0.5^1.6 · π rad/s, and lookStep returns
 * the same state object.
 */
// spec: CITY-AVATAR-R017
import { expect, it } from 'vitest'
import {
  GAMEPAD_LOOK_POWER,
  GAMEPAD_LOOK_RATE_RAD_PER_S,
  LOOK_PITCH_LIMIT_RAD,
  LOOK_SMOOTHING_MAX_S,
  createLookState,
  lookStep,
  type LookInput,
  type LookState,
} from '../../../src/engine/avatar/cameras/look'
import { LOOK_SENSITIVITY } from '../../../src/engine/avatar/inputSystem'

/** One frame's look input: the camera vector of the named source. */
function look(x: number, y: number, source: LookInput['source'] = 'none'): LookInput {
  return { camera: { x, y }, source }
}

/** The shortest-path angular difference, wrapped into (-π, π]. */
function shortest(deltaRad: number): number {
  const tau = Math.PI * 2
  let wrapped = deltaRad % tau
  if (wrapped > Math.PI) wrapped -= tau
  if (wrapped <= -Math.PI) wrapped += tau
  return wrapped
}

it('pitch_clamp_wrap_and_smoothing', () => {
  // The constants the row names.
  expect(GAMEPAD_LOOK_POWER).toBe(1.6)
  expect(GAMEPAD_LOOK_RATE_RAD_PER_S).toBe(Math.PI)
  expect(LOOK_SMOOTHING_MAX_S).toBe(0.12)
  expect(LOOK_PITCH_LIMIT_RAD).toBeCloseTo((89 * Math.PI) / 180, 12)

  // The state starts level and the default smoothing is 0 (snappy); a
  // given constant clamps into [0, 0.12].
  const fresh: LookState = createLookState(0.06)
  expect(fresh).toEqual({
    smoothingS: 0.06,
    pitchRad: 0,
    yawRad: 0,
    targetPitchRad: 0,
    targetYawRad: 0,
  })
  expect(createLookState().smoothingS).toBe(0)
  expect(createLookState(0.5).smoothingS).toBe(LOOK_SMOOTHING_MAX_S)
  expect(createLookState(-1).smoothingS).toBe(0)

  // lookStep advances the state in place and returns the same object.
  const stepped = createLookState(0.06)
  expect(lookStep(stepped, look(0.2, -0.1), 16)).toBe(stepped)

  // The mouse radians pass through untouched, with the locked pointer's
  // signs: +x turns right (yaw decreases) and +y looks down (pitch
  // decreases). Smoothing 0 snaps the view onto the target in one step.
  const passthrough = createLookState()
  lookStep(passthrough, look(0.25, 0), 16)
  expect(passthrough.yawRad).toBe(-0.25)
  lookStep(passthrough, look(0, 0.75), 16)
  expect(passthrough.pitchRad).toBe(-0.75)
  const keyed = createLookState()
  lookStep(keyed, look(0.3, -0.2, 'keyboard'), 16)
  expect(keyed.yawRad).toBe(-0.3)
  expect(keyed.pitchRad).toBe(0.2)

  // A look input of 500 px up, frame after frame: the pitch climbs to the
  // limit and pins at exactly 89π/180, and never exceeds it on any frame.
  const up = createLookState()
  const upRad = 500 * LOOK_SENSITIVITY
  let maxPitch = 0
  for (let frame = 0; frame < 4; frame += 1) {
    lookStep(up, look(0, -upRad), 16)
    maxPitch = Math.max(maxPitch, up.pitchRad)
    expect(up.pitchRad).toBeLessThanOrEqual(LOOK_PITCH_LIMIT_RAD)
    expect(up.pitchRad).toBeGreaterThanOrEqual(-LOOK_PITCH_LIMIT_RAD)
  }
  expect(up.targetPitchRad).toBe(LOOK_PITCH_LIMIT_RAD)
  expect(up.pitchRad).toBe(LOOK_PITCH_LIMIT_RAD)
  expect(maxPitch).toBe(LOOK_PITCH_LIMIT_RAD)
  // The sweep down pins at exactly -89π/180 too.
  for (let frame = 0; frame < 4; frame += 1) {
    lookStep(up, look(0, upRad), 16)
    expect(up.pitchRad).toBeGreaterThanOrEqual(-LOOK_PITCH_LIMIT_RAD)
  }
  expect(up.pitchRad).toBe(-LOOK_PITCH_LIMIT_RAD)

  // The pitch under smoothing never exceeds the limit either, and the
  // reversal leaves no catch-up lag: the target clamps before the ease,
  // so a reversal eases from the limit without unwinding an
  // over-accumulated target.
  const eased = createLookState(0.06)
  for (let frame = 0; frame < 30; frame += 1) {
    lookStep(eased, look(0, -upRad), 16)
    expect(eased.pitchRad).toBeLessThanOrEqual(LOOK_PITCH_LIMIT_RAD)
    expect(eased.pitchRad).toBeGreaterThanOrEqual(-LOOK_PITCH_LIMIT_RAD)
    // The target clamps before the ease: it never accumulates past the
    // limit, so a reversal unwinds nothing.
    expect(eased.targetPitchRad).toBeLessThanOrEqual(LOOK_PITCH_LIMIT_RAD)
  }
  expect(eased.targetPitchRad).toBe(LOOK_PITCH_LIMIT_RAD)
  // The reversal: a 10 rad down step runs past the limit and clamps at
  // -89π/180, and the ease starts from the clamped limit.
  lookStep(eased, look(0, 10), 16)
  expect(eased.targetPitchRad).toBe(-LOOK_PITCH_LIMIT_RAD)

  // The yaw stays inside (-π, π] and a continuous turn crossing the wrap
  // seam stays continuous — with the snap and with the ease: every frame
  // step is small and the turn runs past a full revolution.
  const snapped = createLookState()
  snapped.yawRad = Math.PI - 0.05
  snapped.targetYawRad = Math.PI - 0.05
  let previous = snapped.yawRad
  let snappedTurn = 0
  for (let frame = 0; frame < 80; frame += 1) {
    lookStep(snapped, look(0.1, 0), 16)
    expect(snapped.yawRad).toBeGreaterThan(-Math.PI)
    expect(snapped.yawRad).toBeLessThanOrEqual(Math.PI)
    expect(snapped.targetYawRad).toBeGreaterThan(-Math.PI)
    expect(snapped.targetYawRad).toBeLessThanOrEqual(Math.PI)
    const step = shortest(snapped.yawRad - previous)
    expect(Math.abs(step)).toBeLessThanOrEqual(0.1 + 1e-9)
    snappedTurn += step
    previous = snapped.yawRad
  }
  expect(snappedTurn).toBeLessThan(-7)

  const wrapping = createLookState(0.06)
  wrapping.yawRad = Math.PI - 0.05
  wrapping.targetYawRad = Math.PI - 0.05
  previous = wrapping.yawRad
  let wrappedTurn = 0
  for (let frame = 0; frame < 80; frame += 1) {
    lookStep(wrapping, look(0.3, 0), 16)
    expect(wrapping.yawRad).toBeGreaterThan(-Math.PI)
    expect(wrapping.yawRad).toBeLessThanOrEqual(Math.PI)
    const step = shortest(wrapping.yawRad - previous)
    expect(Math.abs(step)).toBeLessThan(Math.PI)
    expect(Math.abs(step)).toBeLessThanOrEqual(0.75)
    wrappedTurn += step
    previous = wrapping.yawRad
  }
  expect(wrappedTurn).toBeLessThan(-20)

  // The smoothing covers exactly 1 - e⁻¹ of a step in 0.06 s, whatever
  // the frame split: one 60 ms frame and three 20 ms frames land on the
  // same covered fraction.
  const stepRad = 1
  const covered = 1 - Math.exp(-1)
  const single = createLookState(0.06)
  lookStep(single, look(stepRad, 0), 60)
  expect(Math.abs(single.yawRad)).toBeCloseTo(covered * stepRad, 12)
  const split = createLookState(0.06)
  lookStep(split, look(stepRad, 0), 20)
  lookStep(split, look(0, 0), 20)
  lookStep(split, look(0, 0), 20)
  expect(Math.abs(split.yawRad)).toBeCloseTo(covered * stepRad, 12)

  // Smoothing 0 snaps the view onto the target in one step.
  const snap = createLookState()
  lookStep(snap, look(stepRad, 0), 16)
  expect(snap.yawRad).toBe(-stepRad)
  expect(snap.yawRad).toBe(snap.targetYawRad)

  // A non-positive frame advances the smoothing by zero while the radian
  // targets still accumulate.
  const frozen = createLookState(0.06)
  lookStep(frozen, look(0.5, 0), 16)
  const yawAfterFirst = frozen.yawRad
  expect(yawAfterFirst).not.toBe(0)
  lookStep(frozen, look(0.5, 0), 0)
  lookStep(frozen, look(0.5, 0), -100)
  expect(frozen.yawRad).toBe(yawAfterFirst)
  expect(frozen.targetYawRad).toBe(-1.5)

  // The gamepad curve: an axis of 0.5 turns at 0.5^1.6 · π rad/s, and a
  // full deflection turns π rad/s — half a revolution per second.
  const pad = createLookState()
  lookStep(pad, look(0.5, 0, 'gamepad'), 100)
  expect(pad.yawRad).toBeCloseTo(-Math.pow(0.5, GAMEPAD_LOOK_POWER) * GAMEPAD_LOOK_RATE_RAD_PER_S * 0.1, 12)
  const full = createLookState()
  for (let frame = 0; frame < 10; frame += 1) lookStep(full, look(1, 0, 'gamepad'), 100)
  expect(Math.abs(full.yawRad)).toBeCloseTo(Math.PI, 9)

  // Touch turns at the same rate with no curve: the drag reads linearly.
  const drag = createLookState()
  lookStep(drag, look(0.5, 0, 'touch'), 100)
  expect(drag.yawRad).toBeCloseTo(-0.5 * Math.PI * 0.1, 12)
})
