/**
 * @file boat.test.ts
 * @description CITY-AVATAR-R009.4: boats float, pitch on waves and ground in shallow water.
 */
// spec: CITY-AVATAR-R009.4
import { beforeAll, describe, expect, it } from 'vitest'
import { createBoat, stepHull } from '../../../src/engine/physics/jolt/boat'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type BoatProfile, type PhysicsWorld } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const calm = () => 0
const hull = (extra: Partial<BoatProfile> = {}): BoatProfile => ({
  id: 5,
  position: [0, 0.4, 0],
  halfExtents: [1, 0.4, 2.5],
  massKg: 800,
  thrustN: 4000,
  dragNsPerM: 300,
  waveHeight: calm,
  ...extra,
})
/** A sea floor at -3 m that rises to -0.5 m between x = 20 and x = 60. */
const seabed = (w: PhysicsWorld): void => {
  const n = 129
  const heights = new Float32Array(n * n)
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) heights[z * n + x] = -3 + Math.min(1, Math.max(0, (x - 64 - 20) / 40)) * 2.5
  w.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -64, originZ: -64, samples: n, heights } })
}

describe('boats', () => {
  // spec: CITY-AVATAR-R009.4
  it('floats_pitches_and_grounds', () => {
    // At rest the boat floats at its design draft: mass / (water density * hull area) = 0.08 m.
    const w = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    seabed(w)
    const boat = createBoat(w, hull())
    let state = stepHull(w, boat, { throttle: 0, steer: 0 }, 0, DT)
    for (let i = 0; i < 360; i++) {
      state = stepHull(w, boat, { throttle: 0, steer: 0 }, i * DT, DT)
      stepPhysics(w, DT)
    }
    expect(Math.abs(state.draftM - 0.08)).toBeLessThan(0.05)
    w.dispose()

    // A wave under the bow pitches it up: the bow (+z) ends higher than the stern.
    const waves = createPhysicsWorld(2, PHYSICS_SETTINGS.default)
    seabed(waves)
    const bow = createBoat(waves, hull({ waveHeight: (_x, z) => (z > 1 ? 0.4 : 0) }))
    let s2 = stepHull(waves, bow, { throttle: 0, steer: 0 }, 0, DT)
    for (let i = 0; i < 240; i++) {
      s2 = stepHull(waves, bow, { throttle: 0, steer: 0 }, i * DT, DT)
      stepPhysics(waves, DT)
    }
    // Pitch from the quaternion: the forward axis y component is positive when the bow is up.
    const [qx, qy, qz, qw] = s2.rotation
    const forwardY = 2 * (qy * qz - qw * qx)
    expect(forwardY).toBeGreaterThan(0.02)
    waves.dispose()

    // Full thrust toward shallow water stops at the 0.8 m line (water at 0, the sea floor reaches -0.8 at x = 20 + 40 * 2.2/2.5).
    const run = createPhysicsWorld(3, PHYSICS_SETTINGS.default)
    seabed(run)
    const boat3 = createBoat(run, hull({ position: [0, 0.4, 0] }))
    // Thrust along +z is the boat's heading; turn the course by pushing along x with a rotated body is not needed:
    // the sea floor rises with x, so yaw the hull 90 degrees.
    run.setTransform(5, { position: [0, 0.4, 0], rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2] })
    let s3 = stepHull(run, boat3, { throttle: 1, steer: 0 }, 0, DT)
    for (let i = 0; i < 60 * 30; i++) {
      s3 = stepHull(run, boat3, { throttle: 1, steer: 0 }, i * DT, DT)
      stepPhysics(run, DT)
    }
    const lineX = 84 - 64 + (40 * (3 - 0.8)) / 2.5
    expect(s3.grounded).toBe(true)
    expect(s3.position[0]).toBeGreaterThan(lineX - 3)
    expect(s3.position[0]).toBeLessThan(lineX + 1.5)
    run.dispose()
  })
})
