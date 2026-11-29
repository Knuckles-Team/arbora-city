// <GAME-CLOUD-VERSIONING-R001>-R001

import type { CloudVersion, CloudVersionHistoryEntry } from '../../persistence/types.js';
import { computeChecksum } from '../sync/checksum.js';

/** In-memory version store per slot. */
const versionStore: Map<string, CloudVersion[]> = new Map();

let versionCounter = 0;

/**
 * Version-stamp a save on upload.
 * Creates a new version entry for the slot.
 * @param slotId - The save slot ID.
 * @param data - The save data.
 * @param description - Optional description of the change.
 * @returns The version tag.
 */
export function versionSave(slotId: string, data: unknown, description?: string): string {
  versionCounter += 1;
  const checksum = computeChecksum(JSON.stringify(data));

  const version: CloudVersion = {
    versionTag: `v${versionCounter}`,
    slotId,
    uploadedAt: Date.now(),
    checksum,
    sizeBytes: new TextEncoder().encode(JSON.stringify(data)).length,
  };

  if (!versionStore.has(slotId)) {
    versionStore.set(slotId, []);
  }
  versionStore.get(slotId)!.push(version);

  return version.versionTag;
}

/**
 * Get the version list for a slot as history entries.
 * @param slotId - The save slot ID.
 * @param currentTag - The current version tag.
 * @returns The version history.
 */
export function listVersionHistory(
  slotId: string,
  currentTag?: string,
): CloudVersionHistoryEntry[] {
  const versions = versionStore.get(slotId) ?? [];
  return versions.map((v) => ({
    versionTag: v.versionTag,
    slotId: v.slotId,
    uploadedAt: v.uploadedAt,
    checksum: v.checksum,
    sizeBytes: v.sizeBytes,
    isCurrent: currentTag ? v.versionTag === currentTag : false,
  }));
}

/**
 * Get the latest version tag for a slot.
 * @param slotId - The save slot ID.
 * @returns The latest version tag or undefined.
 */
export function getLatestVersion(slotId: string): string | undefined {
  const versions = versionStore.get(slotId);
  if (!versions || versions.length === 0) return undefined;
  return versions[versions.length - 1].versionTag;
}
