// <GAME-SAVE-LOAD-R007>-R007
import { CURRENT_SCHEMA_VERSION } from '../persistence/types.js';

/**
 * Version-stamp a save data object for migration compatibility.
 * @param data - The save data to version.
 * @returns The versioned data with a version field.
 */
export function versionSaveData(data: Record<string, unknown>): {
  version: number;
  data: Record<string, unknown>;
  versionedAt: number;
} {
  return {
    version: CURRENT_SCHEMA_VERSION,
    data,
    versionedAt: Date.now(),
  };
}

/**
 * Get the current schema version.
 */
export function getCurrentVersion(): number {
  return CURRENT_SCHEMA_VERSION;
}
