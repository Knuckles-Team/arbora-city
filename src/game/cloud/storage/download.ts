// spec: GAME-CLOUD-STORAGE-R002

import type { DownloadResult } from '../../types/cloud.js';

/** In-memory cloud storage for MVP. */
const cloudStore: Map<string, { data: unknown; meta: import('../../types/cloud.js').CloudItemMeta }> = new Map();

/**
 * Download save data from cloud storage.
 * @param slotId - The save slot ID.
 * @returns The download result.
 */
export function downloadSaveData(slotId: string): DownloadResult {
  const entry = cloudStore.get(slotId);
  if (!entry) {
    return { success: false, error: 'No data found for slot' };
  }

  try {
    return {
      success: true,
      data: entry.data,
      versionTag: entry.meta.versionTag,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Download failed',
    };
  }
}

/**
 * Download generic data.
 * @param itemId - The item ID.
 * @returns The download result.
 */
export function downloadData(itemId: string): DownloadResult {
  return downloadSaveData(itemId);
}

/**
 * Check if data exists in cloud storage.
 * @param slotId - The save slot ID.
 * @returns true if data exists.
 */
export function hasData(slotId: string): boolean {
  return cloudStore.has(slotId);
}

/**
 * Get the current version tag for a slot.
 * @param slotId - The save slot ID.
 * @returns The version tag or undefined.
 */
export function getVersionTag(slotId: string): string | undefined {
  const entry = cloudStore.get(slotId);
  return entry?.meta.versionTag;
}
