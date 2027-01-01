// spec: CITY-WORLD-R122
/**
 * @file save.ts
 * @description The one save store of the world: one record per body, play
 * instance and kind, written to the storage of the browser.
 */

/** The storage surface the records are written through: `localStorage` or a stub. */
export interface SaveStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/** The one save store's key prefix: every world record of the spine lives under it. */
export const WORLD_SAVE_PREFIX = 'arbora-city.world:'

/**
 * One world record's key: the play instance, the world identity — the spine's
 * planet or settlement id — and the record kind when there is one. One save
 * per body and instance (CITY-WORLD-R122).
 */
export function worldSaveKey(instance: string, worldId: string, kind = ''): string {
  return `${WORLD_SAVE_PREFIX}${instance}:${worldId}${kind ? `:${kind}` : ''}`
}

/** Read one world record; null when nothing is stored or the storage refuses. */
export function readWorldRecord(key: string, storage: SaveStorage = globalThis.localStorage): string | null {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

/** Write one world record; false when the storage refuses. */
export function writeWorldRecord(key: string, json: string, storage: SaveStorage = globalThis.localStorage): boolean {
  try {
    storage.setItem(key, json)
    return true
  } catch {
    return false
  }
}
