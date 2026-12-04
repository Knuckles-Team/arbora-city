/**
 * The reference scene of CITY-ARCH-R020.4: 200 bodies, 1 character and 8
 * vehicles on flat ground, driven by a fixed input script. The crowd half of
 * the scene joins when the Recast adapter lands.
 */
import { createCharacter } from '../../src/engine/physics/jolt/character'
import { createWheeled } from '../../src/engine/physics/jolt/wheeled'
import { createPhysicsWorld } from '../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld, type WheeledProfile } from '../../src/engine/physics/types'
import { TICK_MS } from '../../src/engine/runtime/constants'
import { simStateDigest } from '../../src/engine/runtime/digest'
import { bodyActor, createSimState, loadActor, saveActors, step, walkerActor, wheeledActor, type ActorRecord, type ActorSave, type PhysicsActor, type SimState, type StepHost, type StepInput } from '../../src/engine/runtime/step'
import { vehicleTuning } from '../../src/game/vehicles/vehicles/tuning'

const tuning = vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 })
const profileAt = (id: number, rec: ActorRecord): WheeledProfile => ({
  id,
  tuning,
  position: rec.position,
  rotation: rec.rotation,
  velocity: rec.velocity,
  halfExtents: [0.9, 0.5, 2.2],
  wheelRadiusM: 0.33,
  wheelWidthM: 0.2,
  wheelbaseM: 2.7,
  trackM: 1.6,
  topSpeedMps: 55,
})

/** The first poses of the scene, ascending by id: vehicles 100..107, the walker 3, bodies 1000..1199. */
export const initialRecords = (): ActorRecord[] => {
  const out: ActorRecord[] = [{ id: 3, kind: 'walker', position: [30, 0, 0], rotation: [0, 0, 0, 1], velocity: [0, 0, 0] }]
  for (let v = 0; v < 8; v++) out.push({ id: 100 + v, kind: 'wheeled', position: [-60 + v * 10, 1, 40], rotation: [0, 0, 0, 1], velocity: [0, 0, 0] })
  for (let i = 0; i < 200; i++) {
    out.push({ id: 1000 + i, kind: 'body', position: [(i % 20) * 1.5 - 15, 1 + Math.floor(i / 20) * 1.2, Math.floor(i / 20) * 0.3], rotation: [0, 0, 0, 1], velocity: [0, 0, 0] })
  }
  return out.sort((a, b) => a.id - b.id)
}

/** Build the engines from records in ascending id order. */
export const buildScene = (frameId: number, records: readonly ActorRecord[]): { host: StepHost; world: PhysicsWorld } => {
  const world: PhysicsWorld = createPhysicsWorld(frameId, PHYSICS_SETTINGS.default)
  world.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -256, originZ: -256, samples: 513, heights: new Float32Array(513 * 513) } })
  const actors: PhysicsActor[] = []
  for (const rec of [...records].sort((a, b) => a.id - b.id)) {
    if (rec.kind === 'walker') actors.push(walkerActor(world, createCharacter(world, rec.id, rec.position)))
    else if (rec.kind === 'wheeled') actors.push(wheeledActor(world, createWheeled(world, profileAt(rec.id, rec))))
    else {
      world.addBody({ id: rec.id, shape: { kind: 'box', halfExtents: [0.4, 0.4, 0.4] }, pose: { position: rec.position, rotation: rec.rotation }, motion: 'dynamic', layer: 32, massKg: 20, velocity: rec.velocity })
      actors.push(bodyActor(world, rec.id))
    }
  }
  return { host: { actors, worlds: [world] }, world }
}

/** The fixed input script: every vehicle drives, steering alternately, and the walker walks. */
export const scriptAt = (tick: number): StepInput[] => {
  if (tick === 2) {
    const inputs: StepInput[] = []
    for (let v = 0; v < 8; v++) inputs.push({ type: 'control', id: 100 + v, control: { kind: 'wheeled', input: { throttle: 0.6, steer: v % 2 === 0 ? 0.1 : -0.1, brake: 0, handbrake: false } } })
    inputs.push({ type: 'control', id: 3, control: { kind: 'walker', velocity: [0, 0, 1.4] } })
    return inputs
  }
  return []
}

/** Run `ticks` ticks of the scene from `state` (tick numbering continues from the state). */
export const runScene = (host: StepHost, from: SimState, ticks: number): SimState => {
  let state = from
  for (let t = 0; t < ticks; t++) state = step(state, scriptAt(state.tick), TICK_MS, host)
  return state
}

/** A fresh state seeded with the initial records. */
export const initialState = (): SimState => ({ ...createSimState(42), actors: initialRecords() })

export { simStateDigest, saveActors, loadActor }
export type { ActorSave }
