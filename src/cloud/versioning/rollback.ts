// <GAME-CLOUD-VERSIONING-R002>-R002

import type { CloudVersion } from '../../persistence/types.js';

/** In-memory version store per slot. */
const versionStore: Map<string, CloudVersion[]> = new Map();

/** In-memory data store (maps slotId + versionTag to data). */
const dataStore: Map<string, { data: unknown }> = new Map();

/**
 * Rollback a save to a previous version.
 * @param slotId - The save slot ID.
 * @param targetVersion - The version tag to rollback to.
 * @returns true if the rollback succeeded.
 */
export function rollbackToVersion(slotId: string, targetVersion: string): boolean {
  const versions = versionStore.get(slotId);
  if (!versions) return false;

  const target = versions.find((v) => v.versionTag === targetVersion);
  if (!target) return false;

  // Find the data for this version
  const dataKey = `${slotId}:${targetVersion}`;
  const dataEntry = dataStore.get(dataKey);
  if (dataEntry) {
    // Restore data
    dataStore.set(`${slotId}:current`, dataEntry);
  }

  // Truncate version history to the target version
  const targetIndex = versions.findIndex((v) => v.versionTag === targetVersion);
  if (targetIndex !== -1) {
    versionStore.set(slotId, versions.slice(0, targetIndex + 1));
  }

  return true;
}

/**
 * Rollback by version number (index from latest).
 * @param slotId - The save slot ID.
 * @param stepsBack - Number of versions to go back (0 = current, 1 = previous).
 * @returns The rolled back version tag or undefined.
 */
export function rollbackBySteps(slotId: string, stepsBack: number): string | undefined {
  const versions = versionStore.get(slotId);
  if (!versions || versions.length === 0) return undefined;

  const targetIndex = Math.max(0, versions.length - 1 - stepsBack);
  const target = versions[targetIndex];

  // Restore data
  const dataKey = `${slotId}:${target.versionTag}`;
  const dataEntry = dataStore.get(dataKey);
  if (dataEntry) {
    dataStore.set(`${slotId}:current`, dataEntry);
  }

  // Truncate
  versionStore.set(slotId, versions.slice(0, targetIndex + 1));

  return target.versionTag;
}

/**
 * Store data alongside a version.
 * @param slotId - The save slot ID.
 * @param versionTag - The version tag.
 * @param data - The data to store.
 */
export function storeVersionData(slotId: string, versionTag: string, data: unknown): void {
  dataStore.set(`${slotId}:${versionTag}`, { data });
}
