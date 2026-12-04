/**
 * @file wheeled.test.ts
 * @description CITY-AVATAR-R009.3: suspension, grip and steering run on the engine's vehicle controller.
 */
// spec: CITY-AVATAR-R009.3
import { beforeAll, describe, expect, it } from 'vitest'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { createWheeled, readWheeled, steerAngleDeg, stepWheeled } from '../../../src/engine/physics/jolt/wheeled'
import { PHYSICS_SETTINGS, type PhysicsWorld, type VehicleInput, type WheeledProfile } from '../../../src/engine/physics/types'
import { vehicleTuning } from '../../../src/game/vehicles/vehicles/tuning'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
export const sedanTuning = vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 })
const sedan = (extra: Partial<WheeledProfile> = {}): WheeledProfile => ({
  id: 7,
  tuning: sedanTuning,
  position: [0, 1, 0],
  rotation: [0, 0, 0, 1],
  halfExtents: [0.9, 0.5, 2.2],
  wheelRadiusM: 0.33,
  wheelWidthM: 0.2,
  wheelbaseM: 2.7,
  trackM: 1.6,
  topSpeedMps: 55,
  ...extra,
})
const ground = (w: PhysicsWorld): void => w.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -512, originZ: -512, samples: 1025, heights: new Float32Array(1025 * 1025) } })
const idle: VehicleInput = { throttle: 0, steer: 0, brake: 0, handbrake: false }

describe('wheeled vehicles', () => {
  // spec: CITY-AVATAR-R009.3
  it('suspension_grip_and_steering', () => {
    // A car at rest settles within 2 s: the compression at 2 s equals the compression at 4 s within 1 mm,
    // all four wheels agree within 1 cm, and the value lies between half and full static compression g / (2 pi f)^2.
    const w = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    ground(w)
    const car = createWheeled(w, sedan())
    let state = readWheeled(w, car)
    let at2: readonly number[] = []
    for (let i = 0; i < 240; i++) {
      state = stepWheeled(w, car, idle, DT)
      stepPhysics(w, DT)
      if (i === 119) at2 = state.suspensionCompressionM
    }
    at2.forEach((c, i) => expect(Math.abs(c - (state.suspensionCompressionM[i] as number))).toBeLessThan(0.001))
    const compressions = state.suspensionCompressionM
    expect(Math.max(...compressions) - Math.min(...compressions)).toBeLessThan(0.01)
    for (const c of compressions) {
      expect(c).toBeGreaterThan(0.055)
      expect(c).toBeLessThan(0.11)
    }

    // The steering angle is 8 degrees at top speed and 35 at rest.
    expect(steerAngleDeg(55, 55)).toBeCloseTo(8, 6)
    expect(steerAngleDeg(0, 55)).toBeCloseTo(35, 6)
    w.dispose()

    // A hard turn at top speed slides past the grip peak: the slip angle of the body exceeds 6 degrees.
    const fast = createPhysicsWorld(2, PHYSICS_SETTINGS.default)
    ground(fast)
    const racer = createWheeled(fast, sedan({ velocity: [0, 0, 50] }))
    let maxSlip = 0
    for (let i = 0; i < 180; i++) {
      const s = stepWheeled(fast, racer, { throttle: 1, steer: 1, brake: 0, handbrake: false }, DT)
      stepPhysics(fast, DT)
      const lateral = Math.abs(s.velocity[0] * Math.cos(0) - 0)
      void lateral
      const speed = Math.hypot(s.velocity[0], s.velocity[2])
      if (speed > 5) {
        // Heading from the rotation about y.
        const yaw = 2 * Math.atan2(s.rotation[1], s.rotation[3])
        const course = Math.atan2(s.velocity[0], s.velocity[2])
        let d = Math.abs(course - yaw)
        d = Math.min(d, 2 * Math.PI - d)
        maxSlip = Math.max(maxSlip, (d * 180) / Math.PI)
      }
    }
    expect(maxSlip).toBeGreaterThan(6)
    fast.dispose()

    // A 3-wheel profile refuses.
    const odd = createPhysicsWorld(3, PHYSICS_SETTINGS.default)
    expect(() => createWheeled(odd, sedan({ tuning: { ...sedanTuning, wheels: 3 } }))).toThrow(/BAD_ARGUMENT/)
    odd.dispose()
  })
})
