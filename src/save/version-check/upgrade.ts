// <GAME-SAVE-VERSION-CHECK-R003>-R003
import type { SaveSlotId } from '../../persistence/types.js';
import { CURRENT_SCHEMA_VERSION } from '../../persistence/types.js';

/**
 * Upgrade a save data object to the current schema version.
 * This applies all migration steps in order.
 * @param data - The save data to upgrade.
 * @returns The upgraded data object.
 */
export function upgradeSaveVersion(data: Record<string, unknown>): Record<string, unknown> {
  let current = { ...data };
  const fromVersion = (current.version as number) ?? 1;

  for (let v = fromVersion; v < CURRENT_SCHEMA_VERSION; v++) {
    current = applyMigration(current, v);
    current.version = v + 1;
  }

  return current;
}

/**
 * Apply a single migration step from one version to the next.
 * @param data - The data to migrate.
 * @param fromVersion - The source version.
 * @returns The migrated data.
 */
function applyMigration(data: Record<string, unknown>, fromVersion: number): Record<string, unknown> {
  switch (fromVersion) {
    case 1:
      return migrateV1toV2(data);
    case 2:
      return migrateV2toV3(data);
    case 3:
      return migrateV3toV4(data);
    case 4:
      return migrateV4toV5(data);
    default:
      // No migration defined — return data as-is
      return data;
  }
}

/**
 * Migration from version 1 to version 2.
 * Adds new fields: inventory, wantedLevel.
 * @param data - The version 1 data.
 * @returns The version 2 data.
 */
function migrateV1toV2(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...data };

  // Add new fields with defaults
  if (!('inventory' in result)) {
    result.inventory = [];
  }
  if (!('wantedLevel' in result)) {
    result.wantedLevel = 0;
  }
  if (!('stamina' in result)) {
    result.stamina = 100;
  }
  if (!('skills' in result)) {
    result.skills = {};
  }

  return result;
}

/**
 * Migration from version 2 to version 3.
 * Adds new fields: achievements, faction.
 * @param data - The version 2 data.
 * @returns The version 3 data.
 */
function migrateV2toV3(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...data };

  if (!('achievements' in result)) {
    result.achievements = [];
  }
  if (!('faction' in result)) {
    result.faction = null;
  }
  if (!('reputation' in result)) {
    result.reputation = 0;
  }

  return result;
}

/**
 * Migration from version 3 to version 4.
 * Adds new fields: weather, time.
 * @param data - The version 3 data.
 * @returns The version 4 data.
 */
function migrateV3toV4(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...data };

  if (!('weather' in result)) {
    result.weather = 'clear';
  }
  if (!('timeOfDay' in result)) {
    result.timeOfDay = 0;
  }
  if (!('season' in result)) {
    result.season = 'spring';
  }

  return result;
}

/**
 * Migration from version 4 to version 5.
 * Adds new fields: multiplayerId, session.
 * @param data - The version 4 data.
 * @returns The version 5 data.
 */
function migrateV4toV5(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...data };

  if (!('multiplayerId' in result)) {
    result.multiplayerId = null;
  }
  if (!('session' in result)) {
    result.session = null;
  }
  if (!('networkSynced' in result)) {
    result.networkSynced = false;
  }

  return result;
}
