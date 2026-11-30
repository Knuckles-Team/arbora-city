// <GAME-SAVE-CONFLICTS-R003>-R003
import type { SaveSlotId, ConflictStrategy } from '../../persistence/types.js';

/**
 * A logged conflict entry.
 */
interface ConflictLogEntry {
  logId: string;
  slotId: SaveSlotId;
  localVersion: number;
  cloudVersion: number;
  localChecksum: string;
  cloudChecksum: string;
  strategy: ConflictStrategy;
  resolved: boolean;
  logAt: number;
}

/**
 * In-memory conflict log.
 */
const conflictLog: ConflictLogEntry[] = [];

/**
 * Log a save conflict for debugging purposes.
 * @param slotId - The save slot identifier.
 * @param localVersion - The local save version.
 * @param cloudVersion - The cloud save version.
 * @param localChecksum - The local save checksum.
 * @param cloudChecksum - The cloud save checksum.
 * @param strategy - The resolution strategy used.
 * @param resolved - Whether the conflict was resolved.
 */
export function logConflict(
  slotId: SaveSlotId,
  localVersion: number,
  cloudVersion: number,
  localChecksum: string,
  cloudChecksum: string,
  strategy: ConflictStrategy,
  resolved: boolean,
): void {
  const entry: ConflictLogEntry = {
    logId: `conflict-log-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    slotId,
    localVersion,
    cloudVersion,
    localChecksum,
    cloudChecksum,
    strategy,
    resolved,
    logAt: Date.now(),
  };

  conflictLog.push(entry);
}

/**
 * Get all conflict log entries.
 * @returns Array of log entries.
 */
export function getConflictLog(): ConflictLogEntry[] {
  return [...conflictLog];
}

/**
 * Get the conflict log for a specific slot.
 * @param slotId - The save slot identifier.
 * @returns Array of log entries for the slot.
 */
export function getConflictLogForSlot(slotId: SaveSlotId): ConflictLogEntry[] {
  return conflictLog.filter((entry) => entry.slotId === slotId);
}

/**
 * Get unresolved conflict log entries.
 * @returns Array of unresolved log entries.
 */
export function getUnresolvedConflicts(): ConflictLogEntry[] {
  return conflictLog.filter((entry) => !entry.resolved);
}

/**
 * Clear the conflict log.
 */
export function clearConflictLog(): void {
  conflictLog.length = 0;
}
