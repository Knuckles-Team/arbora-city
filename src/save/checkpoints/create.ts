// <GAME-SAVE-CHECKPOINTS-R001>-R001
import type { CheckpointId, CheckpointRecord, WorldPosition, SaveSlotId } from '../../persistence/types.js';

/**
 * Maximum number of checkpoints per save slot.
 */
export const MAX_CHECKPOINTS = 10;

/**
 * In-memory checkpoint store, keyed by checkpointId.
 */
const checkpointStore: Map<CheckpointId, CheckpointRecord> = new Map();

/**
 * Create a checkpoint at the current game location.
 * @param slotId - The save slot this checkpoint belongs to.
 * @param position - The world position where the checkpoint is created.
 * @param name - A human-readable name for the checkpoint.
 * @returns The created checkpoint record.
 * @throws {Error} If the maximum number of checkpoints is reached.
 */
export function createCheckpoint(
  slotId: SaveSlotId,
  position: WorldPosition,
  name?: string,
): CheckpointRecord {
  const existingCount = countCheckpointsForSlot(slotId);

  if (existingCount >= MAX_CHECKPOINTS) {
    throw new Error(`Maximum checkpoints (${MAX_CHECKPOINTS}) reached for slot "${slotId}"`);
  }

  const checkpointId = `checkpoint-${slotId}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const record: CheckpointRecord = {
    checkpointId,
    slotId,
    name: name || `Checkpoint ${existingCount + 1}`,
    position,
    createdAt: Date.now(),
    version: 1,
  };

  checkpointStore.set(checkpointId, record);
  return record;
}

/**
 * Get all checkpoints for a given save slot.
 * @param slotId - The save slot identifier.
 * @returns Array of checkpoint records sorted by creation time.
 */
export function getCheckpointsForSlot(slotId: SaveSlotId): CheckpointRecord[] {
  const results: CheckpointRecord[] = [];
  for (const record of checkpointStore.values()) {
    if (record.slotId === slotId) {
      results.push({ ...record });
    }
  }
  results.sort((a, b) => a.createdAt - b.createdAt);
  return results;
}

/**
 * Count checkpoints for a slot.
 * @param slotId - The save slot identifier.
 * @returns Number of checkpoints.
 */
export function countCheckpointsForSlot(slotId: SaveSlotId): number {
  let count = 0;
  for (const record of checkpointStore.values()) {
    if (record.slotId === slotId) count++;
  }
  return count;
}

/**
 * Check if a checkpoint exists.
 * @param checkpointId - The checkpoint identifier.
 * @returns True if the checkpoint exists.
 */
export function checkpointExists(checkpointId: CheckpointId): boolean {
  return checkpointStore.has(checkpointId);
}

/**
 * Remove a checkpoint.
 * @param checkpointId - The checkpoint identifier.
 * @returns True if the checkpoint was removed.
 */
export function removeCheckpoint(checkpointId: CheckpointId): boolean {
  return checkpointStore.delete(checkpointId);
}

/**
 * Clear all checkpoints for a given slot.
 * @param slotId - The save slot identifier.
 */
export function clearCheckpointsForSlot(slotId: SaveSlotId): void {
  for (const id of checkpointStore.keys()) {
    const record = checkpointStore.get(id);
    if (record && record.slotId === slotId) {
      checkpointStore.delete(id);
    }
  }
}
