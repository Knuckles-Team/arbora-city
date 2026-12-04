/**
 * @file flight.test.ts
 * @description CITY-AVATAR-R009.5: planes and helicopters apply our forces to engine bodies.
 */
// spec: CITY-AVATAR-R009.5
import { beforeAll, describe, expect, it } from 'vitest'
import { createAircraft, liftCoefficient, stepHeli, stepPlane } from '../../../src/engine/physics/jolt/flight'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type AircraftProfile } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const NO_PLANE = { elevator: 0, aileron: 0, rudder: 0, throttle: 0 }
const profile = (extra: Partial<AircraftProfile> = {}): AircraftProfile => ({
  id: 7,
  position: [0, 500, 0],
  rotation: [0, 0, 0, 1],
  halfExtents: [4, 0.6, 3],
  massKg: 1000,
  wingAreaM2: 16,
  thrustN: 3000,
  cd0: 0.03,
  aspectRatio: 7,
  maxRates: [1.0, 2.0, 0.5],
  ...extra,
})
/** A rotation that pitches the nose up by `deg` about the body x axis (nose is +z). */
const pitchUp = (deg: number): [number, number, number, number] => {
  const half = (-deg * Math.PI) / 360
  return [Math.sin(half), 0, 0, Math.cos(half)]
}
/** Velocity along the heading of a body pitched up by `deg`, so the angle of attack is zero before the pitch is applied. */
const level = (speed: number): [number, number, number] => [0, 0, speed]

describe('flight', () => {
  // spec: CITY-AVATAR-R009.5
  it('lift_stall_and_hover_hold', () => {
    // The coefficient is 2 pi alpha to 15 degrees, then 40% of its peak.
    const peak = liftCoefficient((15 * Math.PI) / 180)
    expect(peak).toBeCloseTo(2 * Math.PI * ((15 * Math.PI) / 180), 6)
    expect(liftCoefficient((18 * Math.PI) / 180)).toBeCloseTo(0.4 * peak, 6)

    // At take-off speed and 8 degrees of attack the plane climbs.
    const w = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    const plane = createAircraft(w, profile({ rotation: pitchUp(8), velocity: level(60) }))
    let state = stepPlane(w, plane, NO_PLANE, DT)
    expect(state.alphaDeg).toBeGreaterThan(7)
    expect(state.alphaDeg).toBeLessThan(9)
    const lift8 = state.liftN
    expect(lift8).toBeGreaterThan(1000 * 9.81)
    stepPhysics(w, DT)
    const vy0 = state.velocity[1]
    for (let i = 0; i < 15; i++) {
      state = stepPlane(w, plane, NO_PLANE, DT)
      stepPhysics(w, DT)
    }
    expect(state.velocity[1]).toBeGreaterThan(vy0)
    w.dispose()

    // At 18 degrees it loses lift.
    const stalled = createPhysicsWorld(2, PHYSICS_SETTINGS.default)
    const p18 = createAircraft(stalled, profile({ rotation: pitchUp(18), velocity: level(60) }))
    const s18 = stepPlane(stalled, p18, NO_PLANE, DT)
    expect(s18.alphaDeg).toBeGreaterThan(17)
    expect(s18.liftN).toBeLessThan(lift8)
    stalled.dispose()

    // A helicopter with zero collective holds its altitude within 0.5 m for 10 s.
    const hover = createPhysicsWorld(3, PHYSICS_SETTINGS.default)
    const heli = createAircraft(hover, profile({ id: 9, massKg: 1500 }))
    let h = stepHeli(hover, heli, { collective: 0, cyclicPitch: 0, cyclicRoll: 0, pedal: 0 }, DT)
    for (let i = 0; i < 600; i++) {
      h = stepHeli(hover, heli, { collective: 0, cyclicPitch: 0, cyclicRoll: 0, pedal: 0 }, DT)
      stepPhysics(hover, DT)
      expect(Math.abs(h.position[1] - 500)).toBeLessThan(0.5)
    }
    hover.dispose()
  })
})
