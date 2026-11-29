// spec: GAME-CLOUD-VERSIONING-R003

import type { CloudVersion } from '../../persistence/types.js';

/** In-memory version store per slot. */
const versionStore: Map<string, CloudVersion[]> = new Map();

/** In-memory data store. */
const dataStore: Map<string, { data: unknown }> = new Map();

/**
 * Migrate save data from one version to another.
 * Applies transformation rules based on version differences.
 * @param slotId - The save slot ID.
 * @param targetVersion - The version to migrate to.
 * @returns true if migration succeeded.
 */
export function migrateSave(slotId: string, targetVersion: string): boolean {
  const versions = versionStore.get(slotId);
  if (!versions) return false;

  // Find current and target version indices
  const currentVersionTag = versions[versions.length - 1].versionTag;
  const target = versions.find((v) => v.versionTag === targetVersion);
  if (!target) return false;

  // Get data at target version
  const targetKey = `${slotId}:${targetVersion}`;
  const targetData = dataStore.get(targetKey);

  if (!targetData) {
    // No data stored at target version; use current data
    const currentKey = `${slotId}:current`;
    const currentData = dataStore.get(currentKey);
    if (!currentData) return false;

    // Apply migration transformation
    const migrated = migrateData(currentData.data, currentVersionTag, targetVersion);
    dataStore.set(targetKey, { data: migrated });
  }

  // Update version history
  versionStore.set(slotId, versions.filter((v) => v.versionTag <= target.versionTag));
  dataStore.set(`${slotId}:current`, dataStore.get(targetKey) ?? { data: null });

  return true;
}

/**
 * Migrate data between version formats.
 * @param data - The data to migrate.
 * @param fromVersion - Source version tag.
 * @param toVersion - Target version tag.
 * @returns The migrated data.
 */
function migrateData(data: unknown, _fromVersion: string, _toVersion: string): unknown {
  // In production, apply version-specific transformations
  // For MVP, return data as-is (identity migration)
  return data;
}
