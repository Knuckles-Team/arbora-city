// spec: CITY-RUNTIME-R001.2
import { describe, expect, it } from 'vitest'
import {
  createSnapshotBuffer,
  HEADER,
  MAX_ENTITIES,
  readSnapshot,
  writeSnapshot,
  type SnapshotEntity,
  type SnapshotSource,
} from '../../../src/engine/runtime/snapshot'

const entity = (id: number, x: number, z = 0): SnapshotEntity => {
  const half = (id % 7) * 0.1
  const s = Math.sin(half)
  return { id, x, y: 0.5, z, qx: 0, qy: s, qz: 0, qw: Math.cos(half), kind: id % 4, state: id % 3, flags: id % 2 }
}

const source = (entities: SnapshotEntity[], tick = 1): SnapshotSource => ({
  tick,
  simTimeMs: tick * 50,
  focus: { x: 0, y: 0, z: 0 },
  entities,
  entitiesCulled: 0,
})

const slotOf = (ids: Uint32Array, id: number): number => ids.indexOf(id)

describe('snapshot layout', () => {
  // spec: CITY-RUNTIME-R001.2
  it('layout_round_trips_and_keeps_slots', () => {
    const buffer = createSnapshotBuffer()
    expect(buffer.byteLength).toBe(573472)
    expect(MAX_ENTITIES).toBe(16384)
    const view = readSnapshot(buffer)

    // 40 entities read back with equal ids, positions and quaternions.
    const forty = Array.from({ length: 40 }, (_, i) => entity(i + 1, i * 1.5, -i))
    writeSnapshot(source(forty), view)
    expect(view.header[HEADER.entityCount]).toBe(40)
    expect(view.header[HEADER.tick]).toBe(1)
    const again = readSnapshot(buffer)
    for (const e of forty) {
      const s = slotOf(again.ids, e.id)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(again.pos[s * 3]).toBeCloseTo(e.x, 5)
      expect(again.pos[s * 3 + 1]).toBeCloseTo(e.y, 5)
      expect(again.pos[s * 3 + 2]).toBeCloseTo(e.z, 5)
      expect(again.rot[s * 4 + 1]).toBeCloseTo(e.qy, 6)
      expect(again.rot[s * 4 + 3]).toBeCloseTo(e.qw, 6)
      expect(again.kind[s]).toBe(e.kind)
      expect(again.state[s]).toBe(e.state)
      expect(again.flags[s]).toBe(e.flags)
    }

    // One entity keeps its slot across 100 ticks while others come and go.
    const watched = 7
    const slot = slotOf(view.ids, watched)
    for (let tick = 2; tick <= 101; tick++) {
      const moving = forty.filter((e) => e.id === watched || (e.id + tick) % 3 !== 0).map((e) => ({ ...e, x: e.x + tick * 0.1 }))
      moving.push(entity(1000 + tick, tick))
      writeSnapshot(source(moving, tick), view)
      expect(slotOf(view.ids, watched)).toBe(slot)
      expect(view.header[HEADER.entityCount]).toBe(moving.length)
    }
    // Freed slots hold id 0.
    expect(slotOf(view.ids, 1000 + 2)).toBe(-1)

    // 16400 entities cull 16, the farthest from the focus.
    const many = Array.from({ length: 16400 }, (_, i) => entity(i + 1, i))
    const big = source(many, 200)
    const fresh = readSnapshot(createSnapshotBuffer())
    writeSnapshot(big, fresh)
    expect(big.entitiesCulled).toBe(16)
    expect(fresh.header[HEADER.entityCount]).toBe(16384)
    expect(slotOf(fresh.ids, 16400)).toBe(-1)
    expect(slotOf(fresh.ids, 16384)).toBeGreaterThanOrEqual(0)
  })
})
