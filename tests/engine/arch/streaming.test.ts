/**
 * @file streaming.test.ts
 * @description CITY-ARCH-R005: streaming work is prioritised, bounded and
 * discardable. A collision tile outranks 20 visual tiles; 100 requests keep
 * 64 with 2 in flight; an expired request is discarded; a stale-version
 * result is dropped; collision and terrain heights are equal at 100 sample
 * points; the tile refinement keeps its hysteresis band; the main thread
 * uploads at most 4 MiB per frame.
 */
// spec: CITY-ARCH-R005
import { describe, expect, it } from 'vitest'
import {
  collisionHeight,
  createStreamingQueue,
  refineLevel,
  STREAM_QUEUE_LIMIT,
  STREAM_TASKS,
  terrainHeight,
  UPLOAD_BUDGET_BYTES,
  type StreamRequest,
} from '../../../src/engine/arch/streaming'

const MiB = 1024 * 1024
const SEED = 12345

const req = (id: number, priority: StreamRequest['priority'], x: number, z: number, recipeVersion = 1): StreamRequest => ({
  id,
  priority,
  position: { x, z },
  recipeVersion,
})

const result = (requestId: number, recipeVersion: number, bytes: number) => ({
  requestId,
  recipeVersion,
  address: [0, 3, 5] as const,
  lod: 2,
  data: new Float32Array(bytes / 4),
})

describe('streaming', () => {
  // spec: CITY-ARCH-R005
  it('priority_bounds_discard_and_one_height_field', () => {
    expect(STREAM_QUEUE_LIMIT).toBe(64)
    expect(STREAM_TASKS).toBe(2)
    expect(UPLOAD_BUDGET_BYTES).toBe(4 * MiB)

    // A camera jump with queued work: a collision tile outranks 20 visual
    // tiles, and the nearest assets run next.
    let camera = { x: 0, z: 0 }
    let version = 1
    const q = createStreamingQueue({ camera: () => camera, recipeVersion: () => version, demandRadius: 500 })
    expect(q.request(req(1, 'collision', 50, 0))).toBe(true)
    for (let i = 0; i < 20; i++) {
      expect(q.request(req(100 + i, 'asset', 10 + i * 9, 0))).toBe(true)
    }
    const first = q.takeTasks(1)
    expect(first).toHaveLength(1)
    expect(first[0].id).toBe(1)
    // 2 tasks run at once: the collision task finishes, then the two nearest
    // assets run next.
    expect(q.complete(result(1, 1, 64))).toBe(true)
    expect(q.takeTasks(2).map((r) => r.id)).toEqual([100, 101])

    // 100 requests keep 64, with 2 tasks running at once.
    const bounded = createStreamingQueue({ camera: () => ({ x: 0, z: 0 }), recipeVersion: () => 1, demandRadius: 5000 })
    let accepted = 0
    for (let i = 0; i < 100; i++) {
      if (bounded.request(req(i, 'asset', i * 10, 0))) accepted++
    }
    expect(accepted).toBe(64)
    expect(bounded.size()).toBe(64)
    expect(bounded.takeTasks(2)).toHaveLength(2)
    expect(bounded.inFlight()).toHaveLength(2)
    expect(bounded.pending()).toHaveLength(62)
    // 2 tasks run at once: no third task starts while two are in flight.
    expect(bounded.takeTasks(5)).toHaveLength(0)
    // The bound holds under pressure: a collision request displaces the worst
    // kept asset, and the queue still holds 64.
    expect(bounded.request(req(200, 'collision', 5, 0))).toBe(true)
    expect(bounded.size()).toBe(64)
    expect(bounded.pending().map((r) => r.id)).not.toContain(63)

    // Work whose demand or version has expired is discarded.
    const demand = createStreamingQueue({ camera: () => camera, recipeVersion: () => version, demandRadius: 500 })
    expect(demand.request(req(9, 'asset', 300, 0))).toBe(true)
    camera = { x: 2000, z: 0 }
    expect(demand.reevaluate()).toBe(1)
    expect(demand.size()).toBe(0)
    expect(demand.request(req(10, 'asset', 10, 0))).toBe(true)
    version = 2
    expect(demand.reevaluate()).toBe(1)
    expect(demand.size()).toBe(0)

    // A stale-version result is dropped; an unknown request id is too.
    const stale = createStreamingQueue({ camera: () => ({ x: 0, z: 0 }), recipeVersion: () => version, demandRadius: 5000 })
    expect(stale.request(req(7, 'asset', 10, 0))).toBe(true)
    expect(stale.takeTasks(1)).toHaveLength(1)
    expect(stale.complete(result(7, 1, 1024))).toBe(false)
    expect(stale.inFlight()).toHaveLength(0)
    expect(stale.complete(result(999, version, 1024))).toBe(false)

    // The main thread uploads at most 4 MiB per frame.
    const budget = createStreamingQueue({ camera: () => ({ x: 0, z: 0 }), recipeVersion: () => 1, demandRadius: 5000 })
    expect(budget.request(req(20, 'asset', 10, 0))).toBe(true)
    expect(budget.request(req(21, 'asset', 20, 0))).toBe(true)
    budget.takeTasks(2)
    expect(budget.complete(result(20, 1, 3 * MiB))).toBe(true)
    // 3 MiB + 2 MiB would exceed the frame's 4 MiB: the second waits.
    expect(budget.complete(result(21, 1, 2 * MiB))).toBe(false)
    budget.endFrame()
    expect(budget.complete(result(21, 1, 2 * MiB))).toBe(true)

    // Terrain, collision and road constraints query one height field: the
    // collision and terrain heights are equal at 100 sample points.
    for (let i = 0; i < 100; i++) {
      const x = i * 37 + 11
      const z = i * 53 + 29
      expect(collisionHeight(SEED, x, z)).toBe(terrainHeight(SEED, x, z))
    }

    // Cube-sphere tiles refine by screen-space error with hysteresis: a tile
    // inside the band keeps its level.
    expect(refineLevel(1, 6, 4, 0.25)).toBe(2)
    expect(refineLevel(1, 4.5, 4, 0.25)).toBe(1)
    expect(refineLevel(1, 2, 4, 0.25)).toBe(0)
    expect(refineLevel(0, 2, 4, 0.25)).toBe(0)
  })
})