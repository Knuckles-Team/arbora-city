// <GAME-CLOUD-STORAGE-R004>-R004

import type { ConflictDecision } from '../../types/cloud.js';
import { computeChecksum } from '../sync/checksum.js';

/** In-memory cloud storage. */
const cloudStore: Map<string, { data: unknown; meta: import('../../types/cloud.js').CloudItemMeta }> = new Map();

/**
 * Detect if there is a conflict between local and cloud data.
 * @param slotId - The save slot ID.
 * @param localData - The local data.
 * @returns true if a conflict is detected.
 */
export function detectConflict(slotId: string, localData: unknown): boolean {
  const cloudEntry = cloudStore.get(slotId);
  if (!cloudEntry) return false;

  const localChecksum = computeChecksum(JSON.stringify(localData));
  const cloudChecksum = computeChecksum(JSON.stringify(cloudEntry.data));
  return localChecksum !== cloudChecksum;
}

/**
 * Resolve a sync conflict between local and cloud data.
 * Uses a merge strategy: if data shapes match, merge known fields; otherwise keep local.
 * @param localData - The local save data.
 * @param cloudData - The cloud save data.
 * @param slotId - The save slot ID.
 * @returns The merged result or undefined if unresolvable.
 */
export function resolveConflict(
  localData: unknown,
  cloudData: unknown,
  slotId: string,
): ConflictDecision & { mergedData?: unknown } {
  const merged = mergeData(localData, cloudData, slotId);
  if (merged) {
    // Store the merged result in cloud
    cloudStore.set(slotId, {
      data: merged,
      meta: {
        itemId: `${slotId}-merged`,
        slotId,
        versionTag: `v-${Date.now()}`,
        sizeBytes: new TextEncoder().encode(JSON.stringify(merged)).length,
        uploadedAt: Date.now(),
        checksum: computeChecksum(JSON.stringify(merged)),
        isCurrent: true,
      },
    });
    return { winner: 'local', mergedData: merged };
  }
  return { winner: 'cloud' };
}

/**
 * Merge two data objects. Falls back to local data if shapes differ.
 * @param local - Local data.
 * @param cloud - Cloud data.
 * @param slotId - The slot ID (for logging).
 * @returns The merged data or undefined.
 */
function mergeData(local: unknown, cloud: unknown, slotId: string): unknown {
  if (typeof local !== 'object' || typeof cloud !== 'object' || !local || !cloud) {
    return local;
  }

  const localObj = local as Record<string, unknown>;
  const cloudObj = cloud as Record<string, unknown>;

  // Shallow merge: cloud fields overwrite local, local fills gaps
  const merged: Record<string, unknown> = { ...cloudObj, ...localObj };
  return merged;
}
