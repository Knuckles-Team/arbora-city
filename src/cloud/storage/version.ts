// <GAME-CLOUD-STORAGE-R007>-R007
// <GAME-CLOUD-VERSIONING-R001>-R001

import type { CloudVersion } from '../../persistence/types.js';
import { computeChecksum } from '../sync/checksum.js';

/** In-memory version store. */
const versions: Map<string, CloudVersion[]> = new Map();

let versionCounter = 0;

/**
 * Track the cloud data version for a save slot.
 * @param slotId - The save slot ID.
 * @param data - The data (used to compute checksum).
 * @returns The version tag.
 */
export function trackVersion(slotId: string, data: unknown): string {
  versionCounter += 1;
  const checksum = computeChecksum(JSON.stringify(data));
  const versionTag = `v${versionCounter}`;

  const cloudVersion: CloudVersion = {
    versionTag,
    slotId,
    uploadedAt: Date.now(),
    checksum,
    sizeBytes: new TextEncoder().encode(JSON.stringify(data)).length,
  };

  if (!versions.has(slotId)) {
    versions.set(slotId, []);
  }
  versions.get(slotId)!.push(cloudVersion);

  return versionTag;
}

/**
 * Get all versions for a save slot.
 * @param slotId - The save slot ID.
 * @returns Array of version entries.
 */
export function getVersions(slotId: string): CloudVersion[] {
  return versions.get(slotId) ?? [];
}

/**
 * Get the current (latest) version for a slot.
 * @param slotId - The save slot ID.
 * @returns The latest version or undefined.
 */
export function getCurrentVersion(slotId: string): CloudVersion | undefined {
  const verList = versions.get(slotId);
  if (!verList || verList.length === 0) return undefined;
  return verList[verList.length - 1];
}
