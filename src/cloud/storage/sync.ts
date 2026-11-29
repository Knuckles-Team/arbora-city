// <GAME-CLOUD-STORAGE-R003>-R003
// <GAME-CLOUD-STORAGE-R004>-R004

import type { SyncOpResult } from '../../types/cloud.js';
import { uploadSaveData } from './upload.js';
import { downloadSaveData } from './download.js';
import { detectConflict } from './conflict.js';
import { computeChecksum } from '../sync/checksum.js';

/** In-memory cloud storage (shared with upload/download). */
const cloudStore: Map<string, { data: unknown; meta: import('../../types/cloud.js').CloudItemMeta }> = new Map();

/**
 * Sync save data bidirectionally between local and cloud.
 * Detects conflicts and resolves them using merge strategy.
 * @param slotId - The save slot ID.
 * @param localData - The local save data.
 * @returns The sync result.
 */
export function syncBidirectional(slotId: string, localData: unknown): SyncOpResult {
  const cloudEntry = cloudStore.get(slotId);

  // No cloud data yet: upload local
  if (!cloudEntry) {
    const result = uploadSaveData(slotId, localData);
    if (result.success) {
      return { success: true, direction: 'upload' };
    }
    return { success: false, direction: 'upload', error: result.error };
  }

  // Both exist: check for conflicts
  const cloudChecksum = computeChecksum(JSON.stringify(cloudEntry.data));
  const localChecksum = computeChecksum(JSON.stringify(localData));

  if (cloudChecksum !== localChecksum) {
    // Conflict detected - use simple merge
    const merged = typeof localData === 'object' && typeof cloudEntry.data === 'object'
      ? { ...cloudEntry.data, ...localData }
      : localData;
    if (merged) {
      // Upload merged result
      uploadSaveData(slotId, merged);
      return { success: true, direction: 'merge', conflict: true };
    }
    return {
      success: false,
      direction: 'merge',
      conflict: true,
      error: 'Unresolvable conflict',
    };
  }

  // No conflict: check if local needs upload
  if (cloudChecksum !== cloudEntry.meta.checksum) {
    uploadSaveData(slotId, localData);
    return { success: true, direction: 'upload' };
  }

  // Up to date
  return { success: true, direction: 'download' };
}

/**
 * Sync data alias for module API.
 * @param slotId - The save slot ID.
 * @param localData - The local data.
 * @returns The sync result.
 */
export function syncData(slotId: string, localData: unknown): SyncOpResult {
  return syncBidirectional(slotId, localData);
}
