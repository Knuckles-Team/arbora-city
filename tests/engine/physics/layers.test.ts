/**
 * @file layers.test.ts
 * @description CITY-AVATAR-R022: masks, ignored pairs and capped, sorted contacts.
 */
// spec: CITY-AVATAR-R022
import { beforeAll, describe, expect, it } from 'vitest'
import { ContactBuffer, LAYERS, MAX_CONTACTS_PER_STEP } from '../../../src/engine/physics/layers'
import { createPhysicsWorld, deliverContacts, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type ContactEvent, type PhysicsWorld } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const floor = { id: 1, originX: -32, originZ: -32, samples: 65, heights: new Float32Array(65 * 65) }
const box = (id: number, y: number, layer: number, mask?: number) => ({
  id,
  shape: { kind: 'box', halfExtents: [0.5, 0.5, 0.5] } as const,
  pose: { position: [0, y, 0] as const, rotation: [0, 0, 0, 1] as const },
  motion: 'dynamic' as const,
  layer,
  massKg: 10,
  ...(mask === undefined ? {} : { mask }),
})
const settle = (world: PhysicsWorld, ticks = 90): void => {
  for (let i = 0; i < ticks; i++) stepPhysics(world, 1 / 60)
}

describe('layers and contacts', () => {
  // spec: CITY-AVATAR-R022
  it('masks_ignore_pairs_and_contact_cap', () => {
    // Default masks: a vehicle dropped on a prop rests on it.
    const stacked = createPhysicsWorld(1, PHYSICS_SETTINGS.phone)
    stacked.loadChunk({ chunkId: 1, terrain: floor })
    stacked.addBody(box(10, 0.5, LAYERS.prop))
    stacked.addBody(box(11, 3, LAYERS.vehicle))
    settle(stacked)
    expect(stacked.bodyState(11)?.position[1]).toBeCloseTo(1.5, 1)
    stacked.dispose()

    // Masks that exclude each other: the vehicle falls through the prop onto the terrain.
    const masked = createPhysicsWorld(2, PHYSICS_SETTINGS.phone)
    masked.loadChunk({ chunkId: 1, terrain: floor })
    masked.addBody(box(10, 0.5, LAYERS.prop, LAYERS.terrain))
    masked.addBody(box(11, 3, LAYERS.vehicle, LAYERS.terrain))
    settle(masked)
    expect(masked.bodyState(11)?.position[1]).toBeCloseTo(0.5, 1)
    masked.dispose()

    // An ignored pair passes.
    const ignored = createPhysicsWorld(3, PHYSICS_SETTINGS.phone)
    ignored.loadChunk({ chunkId: 1, terrain: floor })
    ignored.addBody(box(10, 0.5, LAYERS.prop))
    ignored.addBody(box(11, 3, LAYERS.vehicle))
    ignored.ignorePair(10, 11)
    settle(ignored)
    expect(ignored.bodyState(11)?.position[1]).toBeCloseTo(0.5, 1)

    // Contacts reach handlers only through deliverContacts, sorted by id pair.
    const seen: ContactEvent[] = []
    const live = createPhysicsWorld(4, PHYSICS_SETTINGS.phone)
    live.loadChunk({ chunkId: 1, terrain: floor })
    live.onContact((e) => seen.push(e))
    for (const id of [30, 20, 25]) live.addBody({ ...box(id, 0.6, LAYERS.vehicle), pose: { position: [id, 0.6, 0], rotation: [0, 0, 0, 1] } })
    for (let i = 0; i < 20; i++) stepPhysics(live, 1 / 60)
    expect(seen).toHaveLength(0)
    expect(deliverContacts(live)).toBeGreaterThan(0)
    expect(seen.length).toBeGreaterThan(0)
    for (let i = 1; i < seen.length; i++) {
      const p = seen[i - 1] as ContactEvent
      const q = seen[i] as ContactEvent
      expect(p.a < q.a || (p.a === q.a && p.b <= q.b)).toBe(true)
    }
    ignored.dispose()
    live.dispose()

    // 70 contacts deliver 64, sorted by id pair, and count 6 dropped.
    const buffer = new ContactBuffer()
    const delivered: ContactEvent[] = []
    buffer.onContact((e) => delivered.push(e))
    for (let i = 70; i > 0; i--) buffer.add({ a: i, b: i + 1000, point: [0, 0, 0], normal: [0, 1, 0], impulse: 1 })
    expect(buffer.deliver()).toBe(MAX_CONTACTS_PER_STEP)
    expect(delivered.map((e) => e.a)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1))
    expect(buffer.droppedContacts).toBe(6)
  })
})
