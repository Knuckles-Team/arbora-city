// <GAME-PERSISTENCE-R004>-R004
import type { BackupRecord } from '../persistence/types.js';

/**
 * In-memory backup store for the persistence layer.
 * Backups are kept as simple copies of save data.
 */
const backupStore: Map<string, BackupRecord & { data: unknown }> = new Map();

/**
 * Create a backup copy of the given save data.
 * @param slotId - The save slot identifier.
 * @param data - The save data to back up.
 * @param version - The version of the save data.
 * @param parentSaveId - The save slot this backup was created from.
 * @returns The created backup record.
 */
export function createBackup(
  slotId: string,
  data: unknown,
  version: number,
  parentSaveId: string,
): BackupRecord {
  const backupId = `backup-${slotId}-${Date.now()}`;
  const record: BackupRecord & { data: unknown } = {
    backupId,
    slotId,
    version,
    createdAt: Date.now(),
    parentSaveId,
    data,
  };
  backupStore.set(backupId, record);
  return { backupId, slotId, version, createdAt: record.createdAt, parentSaveId };
}

/**
 * Get all backups for a given save slot.
 * @param slotId - The save slot identifier.
 * @returns Array of backup records.
 */
export function getBackupsForSlot(slotId: string): BackupRecord[] {
  const results: BackupRecord[] = [];
  for (const record of backupStore.values()) {
    if (record.slotId === slotId) {
      results.push({
        backupId: record.backupId,
        slotId: record.slotId,
        version: record.version,
        createdAt: record.createdAt,
        parentSaveId: record.parentSaveId,
      });
    }
  }
  results.sort((a, b) => a.createdAt - b.createdAt);
  return results;
}

/**
 * Get a single backup by ID.
 * @param backupId - The backup identifier.
 * @returns The backup record or undefined.
 */
export function getBackup(backupId: string): BackupRecord | undefined {
  return backupStore.get(backupId)
    ? {
        backupId: backupStore.get(backupId)!.backupId,
        slotId: backupStore.get(backupId)!.slotId,
        version: backupStore.get(backupId)!.version,
        createdAt: backupStore.get(backupId)!.createdAt,
        parentSaveId: backupStore.get(backupId)!.parentSaveId,
      }
    : undefined;
}

/**
 * Clear all backups.
 */
export function clearBackups(): void {
  backupStore.clear();
}
