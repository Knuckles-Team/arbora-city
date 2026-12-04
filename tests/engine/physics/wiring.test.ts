/**
 * @file wiring.test.ts
 * @description CITY-AVATAR-R009.7: physics runs in the simulation step, 3 substeps per tick in a fixed order.
 */
// spec: CITY-AVATAR-R009.7
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createCharacter } from '../../../src/engine/physics/jolt/character'
import { createWheeled } from '../../../src/engine/physics/jolt/wheeled'
import * as worldModule from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld, type WheeledProfile } from '../../../src/engine/physics/types'
import { simStateDigest } from '../../../src/engine/runtime/digest'
import { createSimState, step, walkerActor, wheeledActor, type PhysicsActor, type SimState, type StepHost, type StepInput } from '../../../src/engine/runtime/step'
import { TICK_MS } from '../../../src/engine/runtime/constants'
import { vehicleTuning } from '../../../src/game/vehicles/vehicles/tuning'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const sedan = (): WheeledProfile => ({
  id: 7,
  tuning: vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 }),
  position: [0, 1, 0],
  rotation: [0, 0, 0, 1],
  halfExtents: [0.9, 0.5, 2.2],
  wheelRadiusM: 0.33,
  wheelWidthM: 0.2,
  wheelbaseM: 2.7,
  trackM: 1.6,
  topSpeedMps: 55,
})
const ground = (w: PhysicsWorld): void => w.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -256, originZ: -256, samples: 513, heights: new Float32Array(513 * 513) } })

/** A world with one car and one walker, each behind its `PhysicsActor`. */
const scene = (frameId: number): { host: StepHost; world: PhysicsWorld; actors: PhysicsActor[] } => {
  const world = worldModule.createPhysicsWorld(frameId, PHYSICS_SETTINGS.default)
  ground(world)
  const car = wheeledActor(world, createWheeled(world, sedan()))
  const walker = walkerActor(world, createCharacter(world, 3, [10, 0, 0]))
  const actors = [car, walker]
  return { host: { actors, worlds: [world] }, world, actors }
}

/** The recorded drive: throttle from tick 5, steer from tick 40, brake from tick 80. */
const drive: Record<number, StepInput[]> = {
  5: [{ type: 'control', id: 7, control: { kind: 'wheeled', input: { throttle: 1, steer: 0, brake: 0, handbrake: false } } }],
  40: [{ type: 'control', id: 7, control: { kind: 'wheeled', input: { throttle: 1, steer: 0.4, brake: 0, handbrake: false } } }],
  60: [{ type: 'control', id: 3, control: { kind: 'walker', velocity: [0, 0, 1.4] } }],
  80: [{ type: 'control', id: 7, control: { kind: 'wheeled', input: { throttle: 0, steer: 0, brake: 1, handbrake: false } } }],
}

const run = (frameId: number, ticks: number): { digests: string[]; state: SimState } => {
  const { host, world } = scene(frameId)
  let state = createSimState(42)
  const digests: string[] = []
  for (let t = 0; t < ticks; t++) {
    state = step(state, drive[t] ?? [], TICK_MS, host)
    digests.push(simStateDigest(state))
  }
  world.dispose()
  return { digests, state }
}

describe('physics in the step', () => {
  // spec: CITY-AVATAR-R009.7
  it('substeps_and_replay', () => {
    // One tick runs 3 substeps in a fixed order: each actor in ascending id, then one world step, 3 times.
    const { host, world, actors } = scene(1)
    const order: string[] = []
    const spied: PhysicsActor[] = actors.map((a) => ({ ...a, step: (c, dt, t) => (order.push(`actor${a.id}`), a.step(c, dt, t)) }))
    const worldStep = vi.spyOn(worldModule, 'stepPhysics').mockImplementation(() => {
      order.push('world')
    })
    const contacts = vi.spyOn(worldModule, 'deliverContacts').mockImplementation(() => {
      order.push('contacts')
      return 0
    })
    const next = step(createSimState(42), [], TICK_MS, { ...host, actors: spied, deliver: () => order.push('triggers') })
    worldStep.mockRestore()
    contacts.mockRestore()
    // Contacts and triggers are delivered once, after the 3 substeps.
    expect(order).toEqual([...Array(3).fill(['actor3', 'actor7', 'world']).flat(), 'contacts', 'triggers'])
    expect(next.tick).toBe(1)
    world.dispose()

    // A recorded drive replays to the same digest: two runs from scratch, same inputs, equal digests every tick.
    const a = run(2, 120)
    const b = run(3, 120)
    expect(a.digests).toEqual(b.digests)
    // And the drive did something: the car moved, then braked, and the walker walked.
    const car = a.state.actors.find((r) => r.id === 7)
    expect(Math.abs(car?.position[2] ?? 0)).toBeGreaterThan(5)
    const walker = a.state.actors.find((r) => r.id === 3)
    expect(walker?.position[2]).toBeGreaterThan(0.5)
    // One changed input changes every later digest.
    const changed = (() => {
      const saved = drive[40]
      drive[40] = [{ type: 'control', id: 7, control: { kind: 'wheeled', input: { throttle: 1, steer: -0.4, brake: 0, handbrake: false } } }]
      const r = run(4, 120)
      drive[40] = saved as StepInput[]
      return r
    })()
    expect(changed.digests[39]).toBe(a.digests[39])
    for (let t = 45; t < 120; t++) expect(changed.digests[t]).not.toBe(a.digests[t])
  })
})
