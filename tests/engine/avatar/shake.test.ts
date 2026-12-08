/**
 * @file shake.test.ts
 * @description CITY-AVATAR-R016: the event amounts and the trauma cap, the
 * exact 0.032 rad peak of a 0.8 explosion trauma, the 1.2 per second
 * decay, the noise bound across frames, and reduced motion's exact zero.
 */
// spec: CITY-AVATAR-R016
import { expect, it } from 'vitest'
import {
  COLLISION_TRAUMA,
  EXPLOSION_TRAUMA,
  LANDING_TRAUMA,
  createShake,
} from '../../../src/engine/avatar/cameras/shake'
import { REDUCED_MOTION } from '../../../src/engine/access/motion'

it('trauma_decay_cap_and_reduced_motion', () => {
  // The event amounts the row states.
  expect(LANDING_TRAUMA).toBe(0.2)
  expect(COLLISION_TRAUMA).toBe(0.4)
  expect(EXPLOSION_TRAUMA).toBe(0.8)

  // A 0.8 trauma peaks at 0.032 rad: the event's noise starts at +1, so the
  // onset is the envelope — 0.8² · 0.05 rad and 0.8² · 0.04 m.
  const shake = createShake({ seed: 42 })
  shake.shake(EXPLOSION_TRAUMA)
  expect(shake.trauma).toBe(0.8)
  const peak = shake.offset()
  expect(peak.rotationRad).toBeCloseTo(0.032, 10)
  expect(peak.translationM).toBeCloseTo(0.0256, 10)

  // The cap: a second event adds trauma, never past 1 — and the onset is the
  // envelope at trauma 1.
  shake.shake(EXPLOSION_TRAUMA)
  expect(shake.trauma).toBe(1)
  expect(shake.offset().rotationRad).toBeCloseTo(0.05, 10)

  // The decay: 1.2 per second, clamped at 0 — under the 0.01 rad bound within
  // 2 s (the trauma empties at 0.833 s, so the offset is exactly 0 well
  // inside).
  shake.update(2000)
  expect(shake.trauma).toBe(0)
  expect(shake.offset().rotationRad).toBe(0)
  expect(shake.offset().translationM).toBe(0)

  // The rate holds per frame: 20 frames of 16 ms take 0.384 off the trauma.
  const rate = createShake({ seed: 7 })
  rate.shake(EXPLOSION_TRAUMA)
  for (let i = 0; i < 20; i += 1) rate.update(16)
  expect(rate.trauma).toBeCloseTo(0.8 - 1.2 * 0.32, 10)

  // The noise stays bounded: across a second of frames the rotation never
  // exceeds the 0.032 rad envelope, and it does move.
  const bounded = createShake({ seed: 11 })
  bounded.shake(EXPLOSION_TRAUMA)
  let maxRotation = 0
  let anyMotion = false
  for (let i = 0; i < 60; i += 1) {
    bounded.update(16)
    const off = bounded.offset()
    maxRotation = Math.max(maxRotation, Math.abs(off.rotationRad))
    if (off.rotationRad !== 0) anyMotion = true
  }
  expect(maxRotation).toBeLessThanOrEqual(0.032)
  expect(anyMotion).toBe(true)

  // Reduced motion yields exactly 0: the policy's shake scale is 0, while the
  // trauma still tracks and decays.
  const calm = createShake({ seed: 3, policy: REDUCED_MOTION })
  calm.shake(EXPLOSION_TRAUMA)
  expect(calm.trauma).toBe(0.8)
  expect(calm.offset().rotationRad).toBe(0)
  expect(calm.offset().translationM).toBe(0)
  calm.update(2000)
  expect(calm.trauma).toBe(0)
})