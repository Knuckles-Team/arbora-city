/**
 * @file tuning.test.ts
 * @description CITY-DRIVING-R009.7: the profile numbers configure the engine's vehicle controller.
 */
// spec: CITY-DRIVING-R009.7
import { beforeAll, describe, expect, it } from 'vitest'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { createWheeled, readWheeled, stepWheeled } from '../../../src/engine/physics/jolt/wheeled'
import { PHYSICS_SETTINGS, type VehicleTuning } from '../../../src/engine/physics/types'
import { checkTuning, vehicleTuning, withGrip } from '../../../src/game/vehicles/vehicles/tuning'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const sedanProfile = { massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 }

/** Distance in metres a sedan covers braking hard from 100 km/h on the controller. */
const stoppingDistance = (tuning: VehicleTuning): number => {
  const w = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
  w.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -512, originZ: -512, samples: 1025, heights: new Float32Array(1025 * 1025) } })
  const car = createWheeled(w, {
    id: 7,
    tuning,
    position: [0, 0.8, 0],
    rotation: [0, 0, 0, 1],
    halfExtents: [0.9, 0.5, 2.2],
    wheelRadiusM: 0.33,
    wheelWidthM: 0.2,
    wheelbaseM: 2.7,
    trackM: 1.6,
    topSpeedMps: 55,
    velocity: [0, 0, 100 / 3.6],
  })
  for (let i = 0; i < 30; i++) {
    stepWheeled(w, car, { throttle: 0, steer: 0, brake: 0, handbrake: false }, DT)
    stepPhysics(w, DT)
  }
  const start = readWheeled(w, car).position[2]
  let speed = 100
  for (let i = 0; i < 60 * 12 && speed > 0.2; i++) {
    speed = stepWheeled(w, car, { throttle: 0, steer: 0, brake: 1, handbrake: false }, DT).speedMps
    stepPhysics(w, DT)
  }
  const d = readWheeled(w, car).position[2] - start
  w.dispose()
  return d
}

describe('vehicle tuning', () => {
  // spec: CITY-DRIVING-R009.7
  it('profile_numbers_reach_the_controller', () => {
    const t = vehicleTuning(sedanProfile)
    // The torque curve peaks at 60% of the rpm range (900 to 7000).
    const peak = t.torqueCurve.reduce((a, b) => (b[1] > a[1] ? b : a))
    expect(peak[1]).toBe(1)
    expect((peak[0] - t.minRpm) / (t.maxRpm - t.minRpm)).toBeCloseTo(0.6, 6)
    expect(t.shiftUpRpm).toBeCloseTo(6300, 6)
    expect(t.shiftDownRpm).toBeCloseTo(2450, 6)
    expect(t.clutchS).toBe(0.15)

    // The friction curves peak at 8% slip or 6 degrees and settle at 80% of the peak.
    const lp = t.longitudinalFriction.reduce((a, b) => (b[1] > a[1] ? b : a))
    expect(lp[0]).toBeCloseTo(0.08, 6)
    expect(t.longitudinalFriction.at(-1)?.[1]).toBeCloseTo(0.8 * lp[1], 6)
    const ap = t.lateralFriction.reduce((a, b) => (b[1] > a[1] ? b : a))
    expect(ap[0]).toBe(6)
    expect(t.lateralFriction.at(-1)?.[1]).toBeCloseTo(0.8 * ap[1], 6)

    // Snow scales the friction factor to 0.35; an unsorted curve refuses.
    const snow = withGrip(t, 0.35)
    expect(Math.max(...snow.longitudinalFriction.map((p) => p[1]))).toBeCloseTo(0.35, 6)
    expect(Math.max(...snow.lateralFriction.map((p) => p[1]))).toBeCloseTo(0.35, 6)
    expect(() => checkTuning({ ...t, torqueCurve: [[5000, 1], [900, 0.5]] })).toThrow(/BAD_ARGUMENT/)
    expect(() => checkTuning({ ...t, lateralFriction: [[6, 1], [6, 0.8]] })).toThrow(/BAD_ARGUMENT/)

    // The sedan stops from 100 km/h within 42 m plus or minus 3 m on the controller.
    const stop = stoppingDistance(t)
    expect(Math.abs(stop - 42)).toBeLessThanOrEqual(3)
  })
})
