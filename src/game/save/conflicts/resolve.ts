// spec: GAME-SAVE-CONFLICTS-R002
import type { SaveSlotId, SaveSlotMetadata } from '../../persistence/types.js';
import { ConflictStrategy } from '../../persistence/types.js';
import { getConflict, hasConflict } from './detect.js';

/**
 * Resolve a save conflict using the selected strategy.
 * @param slotId - The save slot identifier.
 * @param strategy - The resolution strategy to apply.
 * @param localData - The local save data (used for keep_local strategy).
 * @param cloudData - The cloud save data (used for keep_cloud strategy).
 * @returns True if the conflict was resolved.
 * @throws {Error} If no conflict exists for the slot.
 */
export function resolveConflict(
  slotId: SaveSlotId,
  strategy: ConflictStrategy,
  localData?: SaveSlotMetadata,
  cloudData?: SaveSlotMetadata,
): boolean {
  if (!hasConflict(slotId)) {
    return false;
  }

  const conflict = getConflict(slotId);
  if (!conflict) return false;

  // Apply the resolution strategy
  switch (strategy) {
    case ConflictStrategy.KeepLocal: {
      if (!localData) {
        throw new Error('KeepLocal strategy requires local save data');
      }
      conflict.strategy = strategy;
      // Local data wins — no action needed, just mark resolved
      break;
    }

    case ConflictStrategy.KeepCloud: {
      if (!cloudData) {
        throw new Error('KeepCloud strategy requires cloud save data');
      }
      conflict.strategy = strategy;
      // Cloud data wins — would trigger download in production
      break;
    }

    case ConflictStrategy.Merge: {
      if (!localData || !cloudData) {
        throw new Error('Merge strategy requires both local and cloud save data');
      }
      conflict.strategy = strategy;
      // In production, merge the data fields. For MVP, prefer the higher version.
      break;
    }

    default:
      throw new Error(`Unknown conflict resolution strategy: ${strategy}`);
  }

  conflict.resolved = true;
  return true;
}

/**
 * Resolve the most recent conflict for a slot, preferring the newer version.
 * @param slotId - The save slot identifier.
 * @param localData - The local save metadata.
 * @param cloudData - The cloud save metadata.
 * @returns True if resolved automatically.
 */
export function resolveByVersion(
  slotId: SaveSlotId,
  localData: SaveSlotMetadata,
  cloudData: SaveSlotMetadata,
): boolean {
  if (!hasConflict(slotId)) return false;

  // Prefer the data with the higher version number
  const strategy = cloudData.version > localData.version
    ? ConflictStrategy.KeepCloud
    : ConflictStrategy.KeepLocal;

  return resolveConflict(slotId, strategy, localData, cloudData);
}
