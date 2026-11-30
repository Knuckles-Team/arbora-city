// <GAME-SAVE-AUTOBACKUP-R003>-R003
import type { SaveSlotId, BackupRecord } from '../../persistence/types.js';
import { countBackups, getAutoBackups } from './create.js';
import { getMaxBackups, getSchedule } from './schedule.js';

/**
 * Enforce the backup retention policy for a save slot.
 * Removes oldest backups if the count exceeds the maximum.
 * @param slotId - The save slot identifier.
 * @returns Number of backups removed.
 */
export function enforceRetention(slotId: SaveSlotId): number {
  const maxBackups = getMaxBackups();
  const count = countBackups(slotId);

  if (count <= maxBackups) {
    return 0;
  }

  // Get backups sorted by creation time (oldest first)
  const backups = getAutoBackups(slotId);
  const toRemove = count - maxBackups;

  // Remove the oldest backups
  for (let i = 0; i < toRemove; i++) {
    const backupToRemove = backups[i];
    if (backupToRemove) {
      removeBackup(backupToRemove.backupId);
    }
  }

  return toRemove;
}

/**
 * Remove a backup from the store.
 * @param backupId - The backup identifier.
 * @returns True if the backup was removed.
 */
export function removeBackup(backupId: string): boolean {
  return autoBackupStore.delete(backupId);
}

/**
 * In-memory backup store.
 */
const autoBackupStore: Map<string, { backupId: string; slotId: string }> = new Map();

/**
 * Register a backup internally for retention tracking.
 * @param backupId - The backup identifier.
 * @param slotId - The save slot identifier.
 */
export function registerBackup(backupId: string, slotId: string): void {
  autoBackupStore.set(backupId, { backupId, slotId });
}

/**
 * Enforce retention for all slots.
 * @returns Map of slotId to number of backups removed.
 */
export function enforceAllRetention(): Map<SaveSlotId, number> {
  const results = new Map<SaveSlotId, number>();
  // In production, iterate over all known slots
  // For now, return empty since we track per-slot
  return results;
}

// Export internal store for use by create.ts
export { autoBackupStore };
