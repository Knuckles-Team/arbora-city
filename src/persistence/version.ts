// <GAME-PERSISTENCE-R003>-R003
import { CURRENT_SCHEMA_VERSION } from '../persistence/types.js';
import type { PlayerState } from '../persistence/types.js';

/**
 * Available data migrations keyed by (fromVersion -> toVersion).
 * Each migration transforms the data from one schema version to the next.
 */
const MIGRATIONS: Record<number, (data: unknown) => unknown> = {
  // Migration from version 1 (current) — no transformation needed yet
  1: (data: unknown) => data,
};

/**
 * Version a save by applying the current schema version.
 * @param data - The raw save data.
 * @param detectedVersion - The version detected in the save file.
 * @returns The versioned data.
 */
export function versionSave(
  data: unknown,
  detectedVersion: number,
): { versionedData: unknown; appliedMigration: boolean } {
  const currentVersion = CURRENT_SCHEMA_VERSION;
  const appliedMigration = detectedVersion < currentVersion;

  if (appliedMigration) {
    let migrated = data;
    for (let v = detectedVersion; v < currentVersion; v++) {
      const migrate = MIGRATIONS[v];
      if (migrate) {
        migrated = migrate(migrated);
      }
    }
    return { versionedData: migrated, appliedMigration: true };
  }

  return { versionedData: data, appliedMigration: false };
}

/**
 * Get the current schema version.
 */
export function getCurrentVersion(): number {
  return CURRENT_SCHEMA_VERSION;
}
