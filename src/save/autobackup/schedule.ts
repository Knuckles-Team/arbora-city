// <GAME-SAVE-AUTOBACKUP-R002>-R002
import type { SaveSlotId, BackupSchedule } from '../../persistence/types.js';

/**
 * Default backup interval: every 5 minutes in milliseconds.
 */
const DEFAULT_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Default maximum backups per slot.
 */
const DEFAULT_MAX_BACKUPS = 5;

/**
 * In-memory backup schedules keyed by slotId.
 */
const schedules: Map<SaveSlotId, BackupSchedule> = new Map();

/**
 * Default interval between automatic backups (ms).
 */
export function getDefaultInterval(): number {
  return DEFAULT_INTERVAL_MS;
}

/**
 * Maximum number of backups retained per slot.
 */
export function getMaxBackups(): number {
  return DEFAULT_MAX_BACKUPS;
}

/**
 * Register a backup schedule for a save slot.
 * @param slotId - The save slot identifier.
 * @param intervalMs - The interval between backups in milliseconds.
 * @param maxBackups - Maximum number of backups to retain.
 */
export function registerSchedule(
  slotId: SaveSlotId,
  intervalMs?: number,
  maxBackups?: number,
): void {
  schedules.set(slotId, {
    enabled: true,
    intervalMs: intervalMs ?? DEFAULT_INTERVAL_MS,
    maxBackups: maxBackups ?? DEFAULT_MAX_BACKUPS,
  });
}

/**
 * Get the backup schedule for a slot.
 * @param slotId - The save slot identifier.
 * @returns The backup schedule or undefined.
 */
export function getSchedule(slotId: SaveSlotId): BackupSchedule | undefined {
  return schedules.get(slotId);
}

/**
 * Check if backup is scheduled for a slot.
 * @param slotId - The save slot identifier.
 * @returns True if backup is enabled.
 */
export function isScheduled(slotId: SaveSlotId): boolean {
  const schedule = schedules.get(slotId);
  return !!schedule && schedule.enabled;
}

/**
 * Get all registered schedules.
 * @returns Array of all schedules.
 */
export function getAllSchedules(): BackupSchedule[] {
  return Array.from(schedules.values());
}

/**
 * Calculate next backup time.
 * @param slotId - The save slot identifier.
 * @returns Timestamp of next scheduled backup.
 */
export function getNextBackupTime(slotId: SaveSlotId): number | undefined {
  const schedule = schedules.get(slotId);
  if (!schedule || !schedule.enabled) return undefined;

  const lastRun = schedule.lastRunAt ?? 0;
  return lastRun + schedule.intervalMs;
}

/**
 * Record a backup run.
 * @param slotId - The save slot identifier.
 */
export function recordBackupRun(slotId: SaveSlotId): void {
  const schedule = schedules.get(slotId);
  if (schedule) {
    schedule.lastRunAt = Date.now();
  }
}
