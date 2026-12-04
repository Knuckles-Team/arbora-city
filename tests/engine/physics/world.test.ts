/**
 * @file world.test.ts
 * @description CITY-AVATAR-R009.1: one collision world per active frame over the engine.
 */
// spec: CITY-AVATAR-R009.1
import { beforeAll, describe, expect, it } from 'vitest'
import { createPhysicsWorld, internals, MAX_FRAMES, stepPhysics, unbindJolt } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

/** A 65 x 65 terrain at 1 m spacing whose height is 2 m everywhere. */
const flat = (id: number, originX: number, height = 2) => ({ id, originX, originZ: 0, samples: 65, heights: new Float32Array(65 * 65).fill(height) })

describe('the collision world', () => {
  // spec: CITY-AVATAR-R009.1
  it('grid_query_raycast_and_chunk_rebuild', () => {
    const world = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    world.loadChunk({
      chunkId: 10,
      terrain: flat(1, 0),
      buildings: [{ id: 2, center: [20, 5, 20], halfExtents: [4, 3, 4] }],
      roads: [{ id: 3, points: new Float32Array([0, 2, 0, 5, 2, 0, 5, 2.1, 5, 0, 2.1, 5, 0, 1.9, 0, 5, 1.9, 5]) }],
      props: [{ id: 4, position: [40, 3, 40], radius: 0.5, halfHeight: 1 }],
    })
    world.loadChunk({ chunkId: 11, terrain: flat(5, 64), buildings: [{ id: 6, center: [100, 5, 20], halfExtents: [4, 3, 4] }] })

    // A ray at the west face of the box returns that face's normal; a ray down returns the terrain height.
    const face = world.raycast([10, 5, 20], [1, 0, 0], 50)
    expect(face?.id).toBe(2)
    expect(face?.normal[0]).toBeCloseTo(-1, 3)
    expect(face?.distance).toBeCloseTo(6, 3)
    const down = world.raycast([30, 10, 30], [0, -1, 0], 50)
    expect(down?.id).toBe(1)
    expect(Math.abs((down?.point[1] ?? 0) - 2)).toBeLessThan(0.01)
    expect(world.raycast([30, 10, 30], [0, 1, 0], 50)).toBeUndefined()

    // Queries answer from loaded chunks only.
    expect(world.query({ min: [0, -1, -1], max: [200, 10, 100] })).toEqual([1, 2, 3, 4, 5, 6])
    world.unloadChunk(11)
    expect(world.query({ min: [0, -1, -1], max: [200, 10, 100] })).toEqual([1, 2, 3, 4])
    expect(world.raycast([100, 5, 20], [0, -1, 0], 50)).toBeUndefined()
    world.loadChunk({ chunkId: 11, buildings: [{ id: 6, center: [100, 5, 20], halfExtents: [4, 3, 4] }] })
    expect(world.query({ min: [90, 0, 10], max: [110, 10, 30] })).toEqual([6])

    // An overlap returns our ids and no engine object.
    const hits = world.overlap({ kind: 'sphere', center: [20, 5, 15.5], radius: 1 })
    expect(hits.map((h) => h.id)).toEqual([2])
    for (const value of [face, down, ...hits]) expect(JSON.stringify(value)).not.toMatch(/ptr|Jolt/)
    expect(Object.getPrototypeOf(face)).toBe(Object.prototype)

    // A kinematic body moves by setTransform.
    world.addBody({ id: 50, shape: { kind: 'box', halfExtents: [1, 1, 1] }, pose: { position: [0, 20, 0], rotation: [0, 0, 0, 1] }, motion: 'kinematic', layer: 32 })
    world.setTransform(50, { position: [3, 20, 0], rotation: [0, 0, 0, 1] })
    expect(world.bodyState(50)?.position[0]).toBeCloseTo(3, 5)

    stepPhysics(world, 1 / 60)

    // Four worlds exist at most; a fifth refuses FRAME_LIMIT.
    const extra: PhysicsWorld[] = [createPhysicsWorld(2, PHYSICS_SETTINGS.phone), createPhysicsWorld(3, PHYSICS_SETTINGS.phone), createPhysicsWorld(4, PHYSICS_SETTINGS.phone)]
    expect(() => createPhysicsWorld(5, PHYSICS_SETTINGS.phone)).toThrow(/FRAME_LIMIT/)
    expect(MAX_FRAMES).toBe(4)
    for (const w of extra) w.dispose()
    world.dispose()
    expect(internals).toBeTypeOf('function')
  })

  it('refuses PHYSICS_UNAVAILABLE when the engine is not bound', () => {
    unbindJolt()
    expect(() => createPhysicsWorld(9, PHYSICS_SETTINGS.default)).toThrow(/PHYSICS_UNAVAILABLE/)
  })
})
