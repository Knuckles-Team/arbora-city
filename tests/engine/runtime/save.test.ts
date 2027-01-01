/**
 * @file save.test.ts
 * @description CITY-WORLD-R122: the spine's world records live in one save store keyed by
 * world identity — one save per body and instance; a refused write reports
 * false and a refused read reports no save.
 */
import { describe, expect, it } from 'vitest'
import { readWorldRecord, worldSaveKey, writeWorldRecord, type SaveStorage } from '../../../src/engine/runtime/save'

describe('the world records', () => {
  it('the_spine_world_records_live_in_one_store', () => {
    // One save per body and instance: the key carries the instance, the world
    // identity and the record kind when there is one.
    expect(worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1')).toBe('arbora-city.world:playtest:starter-v1/42/system/0/planet/1')
    expect(worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1/settlement/0', 'walk')).toBe('arbora-city.world:playtest:starter-v1/42/system/0/planet/1/settlement/0:walk')

    const storage = new MapStorage()
    const key = worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1')
    expect(readWorldRecord(key, storage)).toBeNull()
    expect(writeWorldRecord(key, '{"day":1}', storage)).toBe(true)
    expect(readWorldRecord(key, storage)).toBe('{"day":1}')
    // A second instance is a different world: one save per body and instance.
    expect(readWorldRecord(worldSaveKey('other', 'starter-v1/42/system/0/planet/1'), storage)).toBeNull()

    // A refused write reports false; a refused read reports no save.
    const full: SaveStorage = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError') } }
    expect(writeWorldRecord(key, '{}', full)).toBe(false)
    const broken: SaveStorage = { getItem: () => { throw new Error('SecurityError') }, setItem: () => {} }
    expect(readWorldRecord(key, broken)).toBeNull()
  })
})

/** A `localStorage` stub: a Map behind the storage surface. */
class MapStorage implements SaveStorage {
  private map = new Map<string, string>()
  getItem(key: string): string | null {
    return this.map.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value)
  }
  size(): number {
    return this.map.size
  }
}
