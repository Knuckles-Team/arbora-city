// <GAME-CLOUD-STORAGE-R008>-R008

import type { CloudVersion } from '../../persistence/types.js';

/** In-memory cloud storage. */
const cloudStore: Map<string, { data: unknown; meta: import('../../types/cloud.js').CloudItemMeta }> = new Map();

/** In-memory version store. */
const versions: Map<string, CloudVersion[]> = new Map();

/**
 * Delete save data from cloud storage.
 * @param slotId - The save slot ID.
 * @returns true if data was found and deleted.
 */
export function deleteCloudData(slotId: string): boolean {
  const deleted = cloudStore.delete(slotId);

  // Also delete associated versions
  if (versions.has(slotId)) {
    versions.delete(slotId);
  }

  return deleted;
}

/**
 * Delete specific data by item ID.
 * @param itemId - The item identifier.
 * @returns true if deleted.
 */
export function deleteData(itemId: string): boolean {
  return cloudStore.delete(itemId);
}

/**
 * Check if data exists in cloud storage.
 * @param slotId - The save slot ID.
 * @returns true if data exists.
 */
export function hasData(slotId: string): boolean {
  return cloudStore.has(slotId);
}
