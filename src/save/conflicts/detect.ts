// <GAME-SAVE-CONFLICTS-R001>-R001
import type { SaveSlotId, SaveConflict, ConflictStrategy, SaveSlotMetadata } from '../../persistence/types.js';

/**
 * In-memory conflict store, keyed by slotId.
 */
const conflicts: Map<SaveSlotId, SaveConflict> = new Map();

/**
 * Detect a conflict between local and cloud save data.
 * @param slotId - The save slot identifier.
 * @param localMetadata - The local save metadata.
 * @param cloudChecksum - The checksum of the cloud version.
 * @param cloudVersion - The version of the cloud save.
 * @returns The detected conflict.
 */
export function detectConflict(
  slotId: SaveSlotId,
  localMetadata: SaveSlotMetadata,
  cloudChecksum: string,
  cloudVersion: number,
): SaveConflict {
  const existing = conflicts.get(slotId);

  // Return existing if already detected for this slot
  if (existing) {
    return existing;
  }

  const conflict: SaveConflict = {
    slotId,
    localVersion: localMetadata.version,
    cloudVersion,
    localChecksum: localMetadata.checksum,
    cloudChecksum,
    detectedAt: Date.now(),
  };

  conflicts.set(slotId, conflict);
  return conflict;
}

/**
 * Check if a conflict exists for a slot.
 * @param slotId - The save slot identifier.
 * @returns True if a conflict is detected.
 */
export function hasConflict(slotId: SaveSlotId): boolean {
  const conflict = conflicts.get(slotId);
  return !!conflict && !conflict.resolved;
}

/**
 * Get the conflict for a slot.
 * @param slotId - The save slot identifier.
 * @returns The conflict or undefined.
 */
export function getConflict(slotId: SaveSlotId): SaveConflict | undefined {
  return conflicts.get(slotId);
}

/**
 * Get all detected conflicts.
 * @returns Array of all conflicts.
 */
export function getAllConflicts(): SaveConflict[] {
  return Array.from(conflicts.values());
}

/**
 * Clear all conflicts.
 */
export function clearConflicts(): void {
  conflicts.clear();
}
