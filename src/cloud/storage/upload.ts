// <GAME-CLOUD-STORAGE-R001>-R001

import type { UploadResult, CloudItemMeta } from '../../types/cloud.js';
import { computeChecksum } from '../sync/checksum.js';

/** In-memory cloud storage for MVP. */
const cloudStore: Map<string, { data: unknown; meta: CloudItemMeta }> = new Map();

/**
 * Upload save data to cloud storage.
 * @param slotId - The save slot ID.
 * @param data - The data to upload.
 * @returns The upload result.
 */
export function uploadSaveData(slotId: string, data: unknown): UploadResult {
  try {
    const serialized = JSON.stringify(data);
    const checksum = computeChecksum(serialized);
    const sizeBytes = new TextEncoder().encode(serialized).length;

    // Generate version tag
    const versionTag = `v${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const meta: CloudItemMeta = {
      itemId: `${slotId}-${versionTag}`,
      slotId,
      versionTag,
      sizeBytes,
      uploadedAt: Date.now(),
      checksum,
      isCurrent: true,
    };

    cloudStore.set(slotId, { data, meta });

    return { success: true, versionTag, sizeBytes };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Upload failed',
    };
  }
}

/**
 * Upload generic data (not tied to a save slot).
 * @param itemId - The item identifier.
 * @param data - The data to upload.
 * @returns The upload result.
 */
export function uploadData(itemId: string, data: unknown): UploadResult {
  return uploadSaveData(itemId, data);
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
 * Get the size of data in cloud storage.
 * @param slotId - The save slot ID.
 * @returns The size in bytes or 0.
 */
export function getDataSize(slotId: string): number {
  const entry = cloudStore.get(slotId);
  return entry?.meta?.sizeBytes ?? 0;
}
