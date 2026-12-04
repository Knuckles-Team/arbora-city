/**
 * @file joltStep.ts
 * @description The one Jolt step measurement of CITY-ARCH-R020.7: the Node bench and the throttled browser proof
 * both call it, so the two numbers measure the same scene.
 */
import { createCharacter } from '../../src/engine/physics/jolt/character'
import { createWheeled } from '../../src/engine/physics/jolt/wheeled'
import { createPhysicsWorld, stepPhysics } from '../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS } from '../../src/engine/physics/types'
import { vehicleTuning } from '../../src/game/vehicles/vehicles/tuning'

/** The 95th percentile of a list of times. */
export const p95 = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * 0.95))] as number

/** p95 of 3 physics substeps with `bodies` boxes, 1 character and `vehicles` cars; `workerThreads` only counts on the threaded module. */
export const measureJoltStep = (bodies: number, vehicles: number, workerThreads = 0): number => {
  const world = createPhysicsWorld(1, { ...PHYSICS_SETTINGS.default, workerThreads })
  world.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -256, originZ: -256, samples: 513, heights: new Float32Array(513 * 513) } })
  for (let i = 0; i < bodies; i++) {
    world.addBody({ id: 1000 + i, shape: { kind: 'box', halfExtents: [0.4, 0.4, 0.4] }, pose: { position: [(i % 20) * 1.5 - 15, 1 + Math.floor(i / 20) * 1.2, Math.floor(i / 20) * 0.3], rotation: [0, 0, 0, 1] }, motion: 'dynamic', layer: 32, massKg: 20 })
  }
  createCharacter(world, 3, [30, 0, 0])
  const tuning = vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 })
  for (let v = 0; v < vehicles; v++) {
    createWheeled(world, { id: 100 + v, tuning, position: [-40 + v * 8, 1, 40], rotation: [0, 0, 0, 1], halfExtents: [0.9, 0.5, 2.2], wheelRadiusM: 0.33, wheelWidthM: 0.2, wheelbaseM: 2.7, trackM: 1.6, topSpeedMps: 55 })
  }
  for (let i = 0; i < 20; i++) for (let s = 0; s < 3; s++) stepPhysics(world, 1 / 60)
  const times: number[] = []
  for (let tick = 0; tick < 100; tick++) {
    const t0 = performance.now()
    for (let s = 0; s < 3; s++) stepPhysics(world, 1 / 60)
    times.push(performance.now() - t0)
  }
  world.dispose()
  return p95(times)
}
