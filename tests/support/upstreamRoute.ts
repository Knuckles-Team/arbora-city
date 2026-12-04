/**
 * The scripted route of CITY-ARCH-R020.8: the avatar walks 10 s into a wall, a car drives 200 m, and 200
 * citizens cross a junction. It runs on engine code only, so the Node check and every browser run it alike.
 * The caller starts both engines first.
 */
import { createCharacter, moveCharacter } from '../../src/engine/physics/jolt/character'
import { createWheeled } from '../../src/engine/physics/jolt/wheeled'
import { createPhysicsWorld, stepPhysics } from '../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld, type VehicleInput } from '../../src/engine/physics/types'
import { vehicleTuning } from '../../src/game/vehicles/vehicles/tuning'
import { freshRecords, runRecastScene } from '../engine/arch/recast.digest'

const DT = 1 / 60
const ground = (w: PhysicsWorld): void => w.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -512, originZ: -512, samples: 1025, heights: new Float32Array(1025 * 1025) }, buildings: [{ id: 2, center: [0, 2, 10], halfExtents: [10, 2, 0.5] }] })

export interface RouteResult {
  /** The walker's final z after 10 s into a wall whose near face is at z = 9.5. */
  walkerZ: number
  /** Metres the walker moved in the last second of the 10 s. */
  walkerLastSecondM: number
  /** Seconds the car needed to cover 200 m, or null. */
  driveSeconds: number | null
  /** The smallest distance between any two of 200 citizens at the end of the crossing. */
  minCitizenGapM: number
}

export const runRoute = (frameBase: number): RouteResult => {
  const walk = createPhysicsWorld(frameBase, PHYSICS_SETTINGS.default)
  ground(walk)
  const walker = createCharacter(walk, 3, [0, 0, 0])
  let state = moveCharacter(walk, walker, [0, 0, 0], DT)
  let zAt9 = 0
  for (let i = 0; i < 600; i++) {
    state = moveCharacter(walk, walker, [0, 0, 1.4], DT)
    stepPhysics(walk, DT)
    if (i === 539) zAt9 = state.position[2]
  }
  walk.dispose()

  const drive = createPhysicsWorld(frameBase + 1, PHYSICS_SETTINGS.default)
  ground(drive)
  const car = createWheeled(drive, {
    id: 7,
    tuning: vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 }),
    position: [100, 1, -400],
    rotation: [0, 0, 0, 1],
    halfExtents: [0.9, 0.5, 2.2],
    wheelRadiusM: 0.33,
    wheelWidthM: 0.2,
    wheelbaseM: 2.7,
    trackM: 1.6,
    topSpeedMps: 55,
  })
  const input: VehicleInput = { throttle: 1, steer: 0, brake: 0, handbrake: false }
  let driveSeconds: number | null = null
  for (let i = 0; i < 60 * 40 && driveSeconds === null; i++) {
    const s = readCar(drive, car, input)
    stepPhysics(drive, DT)
    if (s.position[2] - -400 >= 200) driveSeconds = i * DT
  }
  drive.dispose()

  const crowd = runRecastScene(freshRecords(200), 400)
  let gap = Infinity
  for (let i = 0; i < crowd.records.length; i++) {
    for (let j = i + 1; j < crowd.records.length; j++) {
      const a = crowd.records[i]!.pos
      const b = crowd.records[j]!.pos
      gap = Math.min(gap, Math.sqrt((a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2))
    }
  }
  return { walkerZ: state.position[2], walkerLastSecondM: Math.abs(state.position[2] - zAt9), driveSeconds, minCitizenGapM: gap }
}

import { stepWheeled } from '../../src/engine/physics/jolt/wheeled'
import type { WheeledHandle } from '../../src/engine/physics/types'
const readCar = (w: PhysicsWorld, car: WheeledHandle, input: VehicleInput) => stepWheeled(w, car, input, DT)
