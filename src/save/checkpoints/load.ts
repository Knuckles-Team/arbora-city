// <GAME-SAVE-CHECKPOINTS-R002>-R002
import type { LoadResult, CheckpointId, SaveSlotId, SaveSlotMetadata, WorldPosition } from '../../persistence/types.js';
import { checkpointExists, getCheckpointsForSlot } from './create.js';

/**
 * Load the game state from a checkpoint.
 * @param checkpointId - The checkpoint identifier to load from.
 * @returns Load result containing the checkpoint data and position.
 */
export function loadCheckpoint(
  checkpointId: CheckpointId,
  slotId: SaveSlotId,
): LoadResult {
  // Verify the checkpoint exists
  if (!checkpointExists(checkpointId)) {
    return {
      success: false,
      error: {
        code: 'CHECKPOINT_NOT_FOUND',
        message: `Checkpoint "${checkpointId}" does not exist`,
      },
    };
  }

  // Retrieve checkpoint record
  const checkpoints = getCheckpointsForSlot(slotId);
  const checkpoint = checkpoints.find((c) => c.checkpointId === checkpointId);

  if (!checkpoint) {
    return {
      success: false,
      error: {
        code: 'CHECKPOINT_NOT_FOUND',
        message: `Checkpoint "${checkpointId}" not found in slot "${slotId}"`,
      },
    };
  }

  // Return the checkpoint position and metadata
  const metadata: SaveSlotMetadata = {
    slotId,
    version: checkpoint.version,
    createdAt: checkpoint.createdAt,
    modifiedAt: checkpoint.createdAt,
    playerState: {
      playerId: slotId,
      playerName: 'Player',
      position: checkpoint.position,
      health: 100,
      armor: 0,
      money: 0,
      score: 0,
    },
    checksum: computeChecksum(checkpoint),
  };

  return {
    success: true,
    data: checkpoint.position,
    metadata,
  };
}

/**
 * Load a checkpoint by index (0-based) within a slot.
 * @param slotId - The save slot identifier.
 * @param index - The zero-based index of the checkpoint.
 * @returns Load result.
 */
export function loadCheckpointByIndex(
  slotId: SaveSlotId,
  index: number,
): LoadResult {
  const checkpoints = getCheckpointsForSlot(slotId);

  if (index < 0 || index >= checkpoints.length) {
    return {
      success: false,
      error: {
        code: 'CHECKPOINT_INDEX_OUT_OF_RANGE',
        message: `Checkpoint index ${index} is out of range for slot "${slotId}" (has ${checkpoints.length} checkpoints)`,
      },
    };
  }

  return loadCheckpoint(checkpoints[index].checkpointId, slotId);
}

/**
 * Compute a checksum for a checkpoint record.
 * @param checkpoint - The checkpoint record.
 * @returns Hex checksum string.
 */
function computeChecksum(checkpoint: { checkpointId: string; position: WorldPosition; createdAt: number }): string {
  const str = `${checkpoint.checkpointId}|${checkpoint.position.x},${checkpoint.position.y},${checkpoint.position.z}|${checkpoint.createdAt}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}
