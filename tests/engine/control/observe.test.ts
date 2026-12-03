// spec: CITY-CONTROL-R004.1
import { describe, expect, it } from 'vitest'
import {
  observe,
  OBSERVATION_MAX_BYTES,
  snapshotId,
  type ObserveInput,
} from '../../../src/engine/control/observe'
import { createSnapshotBuffer, readSnapshot, writeSnapshot, type SnapshotEntity } from '../../../src/engine/runtime/snapshot'

describe('observe', () => {
  // spec: CITY-CONTROL-R004.1
  it('observation_is_bounded_stable_and_authorized', () => {
    const view = readSnapshot(createSnapshotBuffer())
    const keys = new Map<number, string>()
    // 500 entities from 0.5 m to 999.5 m; the 4th and 11th nearest are unreadable.
    const fixture = (shift: number): SnapshotEntity[] =>
      Array.from({ length: 500 }, (_, i) => {
        const key = `character-${i}`
        const id = snapshotId(key)
        keys.set(id, key)
        const r = 0.5 + i * 2 + shift
        return { id, x: r * Math.cos(i), y: 0, z: r * Math.sin(i), qx: 0, qy: 0, qz: 0, qw: 1, kind: 0, state: 1, flags: 0 }
      })
    const unreadable = new Set(['character-3', 'character-10'])
    const input = (tick: number): ObserveInput => ({
      tick,
      snapshot: view,
      keys,
      origin: { x: 0, y: 0, z: 0 },
      readable: (key) => !unreadable.has(key),
      view: { mode: '3d', cameraMode: 'overview', speed: 1, avatar: { x: 0, z: 0, heading: 0, mode: 'Street' } },
      selection: null,
      resources: { knowledge: 3 },
      objectives: [],
      actions: [{ name: 'world.focus', family: 'world', constraints: 'x, z in metres' }],
    })

    writeSnapshot({ tick: 1, simTimeMs: 50, focus: { x: 0, y: 0, z: 0 }, entities: fixture(0), entitiesCulled: 0 }, view)
    const first = observe(input(1))
    expect(first.tick).toBe(1)
    expect(first.entities).toHaveLength(200)
    for (let i = 1; i < first.entities.length; i++) {
      expect(first.entities[i].distance).toBeGreaterThanOrEqual(first.entities[i - 1].distance)
    }
    expect(first.entities.every((e) => e.distance <= 500)).toBe(true)
    // The unreadable two are absent, so the 200 are the 202 nearest minus those two.
    const keysSeen = first.entities.map((e) => e.key)
    expect(keysSeen).not.toContain('character-3')
    expect(keysSeen).not.toContain('character-10')
    expect(keysSeen.at(-1)).toBe('character-201')
    // Ids are the snapshot ids.
    for (const e of first.entities) expect([...view.ids]).toContain(e.id)

    // A second tick with motion keeps every id.
    writeSnapshot({ tick: 2, simTimeMs: 100, focus: { x: 0, y: 0, z: 0 }, entities: fixture(0.25), entitiesCulled: 0 }, view)
    const second = observe(input(2))
    expect(second.entities.map((e) => [e.key, e.id])).toEqual(first.entities.map((e) => [e.key, e.id]))
    expect(second.entities[0].distance).not.toBe(first.entities[0].distance)

    // The JSON stays under 64 KiB.
    expect(new TextEncoder().encode(JSON.stringify(second)).length).toBeLessThan(OBSERVATION_MAX_BYTES)
    // Nothing beyond 500 m appears, even with room to spare.
    const far = observe({ ...input(3), origin: { x: 5000, y: 0, z: 5000 } })
    expect(far.entities).toHaveLength(0)
  })
})
