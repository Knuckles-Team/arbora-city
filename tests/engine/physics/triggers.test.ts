/**
 * @file triggers.test.ts
 * @description CITY-AVATAR-R009.6: door, seat and stop triggers are sensor bodies.
 */
// spec: CITY-AVATAR-R009.6
import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacter, moveCharacter } from '../../../src/engine/physics/jolt/character'
import { createTrigger, createTriggerTracker, type TriggerEvent } from '../../../src/engine/physics/jolt/triggers'
import { createPhysicsWorld, deliverContacts, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const flat = () => ({ id: 1, originX: -32, originZ: -32, samples: 65, heights: new Float32Array(65 * 65).fill(0) })

/** Walk the avatar along +z at 1.4 m/s from `z0` to `z1`, delivering contacts after every substep like `step` does. */
const walk = (world: ReturnType<typeof createPhysicsWorld>, handle: ReturnType<typeof createCharacter>, tracker: ReturnType<typeof createTriggerTracker>, z0: number, z1: number) => {
  const events: TriggerEvent[] = []
  const steps = Math.ceil((z1 - z0) / (1.4 * DT))
  for (let i = 0; i < steps; i++) {
    moveCharacter(world, handle, [0, 0, 1.4], DT)
    stepPhysics(world, DT)
    deliverContacts(world)
    events.push(...tracker.deliver())
  }
  return events
}

describe('triggers', () => {
  // spec: CITY-AVATAR-R009.6
  it('door_seat_and_stop_triggers', () => {
    const world = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    world.loadChunk({ chunkId: 1, terrain: flat() })
    createTrigger(world, { id: 100, kind: 'door', target: 'building-a', center: [0, 1.25, 5], connector: true })
    createTrigger(world, { id: 101, kind: 'seat', target: 'car-7', center: [10, 1, 0] })
    createTrigger(world, { id: 102, kind: 'stop', target: 'stop-3', center: [-10, 1, 0] })

    // Walking through the door box emits one enter and one exit.
    const avatar = createCharacter(world, 50, [0, 0, 0])
    const tracker = createTriggerTracker(world, 50)
    for (let i = 0; i < 20; i++) {
      moveCharacter(world, avatar, [0, 0, 0], DT)
      stepPhysics(world, DT)
    }
    tracker.deliver()
    const crossing = walk(world, avatar, tracker, 0, 10)
    const doorEvents = crossing.filter((e) => e.triggerId === 100)
    expect(doorEvents.map((e) => e.type)).toEqual(['TriggerEnter', 'TriggerExit'])
    expect(doorEvents[0]).toMatchObject({ kind: 'door', target: 'building-a' })

    // Standing in the door and pressing interact enters the building and reaches the connector panel.
    const doorWorld = createPhysicsWorld(4, PHYSICS_SETTINGS.default)
    doorWorld.loadChunk({ chunkId: 1, terrain: flat() })
    createTrigger(doorWorld, { id: 100, kind: 'door', target: 'building-a', center: [0, 1.25, 5], connector: true })
    const guest = createCharacter(doorWorld, 50, [0, 0, 0])
    const doorTracker = createTriggerTracker(doorWorld, 50)
    walk(doorWorld, guest, doorTracker, 0, 5)
    expect(doorTracker.interact()).toEqual({ type: 'EnterBuilding', target: 'building-a', panel: true })

    // Inside the seat sphere, interact enters the vehicle.
    const seatWorld = createPhysicsWorld(2, PHYSICS_SETTINGS.default)
    seatWorld.loadChunk({ chunkId: 1, terrain: flat() })
    createTrigger(seatWorld, { id: 101, kind: 'seat', target: 'car-7', center: [0, 1, 2] })
    const walker = createCharacter(seatWorld, 50, [0, 0, 0])
    const seatTracker = createTriggerTracker(seatWorld, 50)
    const entered = walk(seatWorld, walker, seatTracker, 0, 2)
    expect(entered.some((e) => e.type === 'TriggerEnter' && e.kind === 'seat')).toBe(true)
    expect(seatTracker.interact()).toEqual({ type: 'EnterVehicle', target: 'car-7' })

    // A stop sphere emits its target id.
    const stopWorld = createPhysicsWorld(3, PHYSICS_SETTINGS.default)
    stopWorld.loadChunk({ chunkId: 1, terrain: flat() })
    createTrigger(stopWorld, { id: 102, kind: 'stop', target: 'stop-3', center: [0, 1, 6] })
    const w3 = createCharacter(stopWorld, 50, [0, 0, 0])
    const stopTracker = createTriggerTracker(stopWorld, 50)
    const stopEvents = walk(stopWorld, w3, stopTracker, 0, 4)
    expect(stopEvents.find((e) => e.kind === 'stop')?.target).toBe('stop-3')
    world.dispose()
    doorWorld.dispose()
    seatWorld.dispose()
    stopWorld.dispose()
  })
})
