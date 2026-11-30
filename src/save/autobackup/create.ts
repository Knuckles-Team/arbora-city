// <GAME-SAVE-AUTOBACKUP-R001>-R001
import type { BackupId, SaveSlotId, BackupRecord } from '../../persistence/types.js';
import { createBackup } from '../../persistence/backup.js';

/**
 * Maximum number of backups per save slot.
 */
const MAX_BACKUPS = 5;

/**
 * In-memory backup store, keyed by backupId.
 */
const backupStore: Map<BackupId, BackupRecord & { data: unknown }> = new Map();

/**
 * Create an automatic backup of a save slot.
 * Called whenever the player saves to create a safety copy.
 * @param slotId - The save slot identifier.
 * @param data - The save data to back up.
 * @param version - The save data version.
 * @returns The created backup record.
 */
export function createAutoBackup(
  slotId: SaveSlotId,
  data: unknown,
  version: number,
): BackupRecord {
  const backupId = `backup-${slotId}-${Date.now()}` as BackupId;
  const record: BackupRecord & { data: unknown } = {
    backupId,
    slotId,
    version,
    createdAt: Date.now(),
    parentSaveId: slotId,
    data,
  };

  backupStore.set(backupId, record);

  // Also register in the persistence backup layer
  return createBackup(slotId, data, version, slotId);
}

/**
 * Get all backups for a save slot.
 * @param slotId - The save slot identifier.
 * @returns Array of backup records sorted by creation time.
 */
export function getAutoBackups(slotId: SaveSlotId): BackupRecord[] {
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
 * Count backups for a slot.
 * @param slotId - The save slot identifier.
 * @returns Number of backups.
 */
export function countBackups(slotId: SaveSlotId): number {
  let count = 0;
  for (const record of backupStore.values()) {
    if (record.slotId === slotId) count++;
  }
  return count;
}

/**
 * Check if backup limit would be exceeded.
 * @param slotId - The save slot identifier.
 * @returns True if adding a new backup would exceed the limit.
 */
export function wouldExceedLimit(slotId: SaveSlotId): boolean {
  return countBackups(slotId) >= MAX_BACKUPS;
}
