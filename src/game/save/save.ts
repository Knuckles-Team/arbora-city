// <GAME-SAVE-LOAD-R002>-R002
import type { PlayerState, SaveResult } from '../persistence/types.js';
import { createBackup, registerSaveSlot } from '../persistence/index.js';

/**
 * Save the current game state to a slot.
 * @param slotId - The save slot identifier.
 * @param playerState - The player state to save.
 * @returns Result of the save operation.
 */
export async function saveGame(
  slotId: string,
  playerState: PlayerState,
): Promise<SaveResult> {
  // Create a backup before overwriting
  createBackup(slotId, playerState, 1, slotId);

  // Register the slot in the listing
  registerSaveSlot({
    slotId,
    version: 1,
    createdAt: playerState.score || Date.now(),
    modifiedAt: Date.now(),
    playerState,
    checksum: computeChecksum(playerState),
  });

  // Delegate to persistence layer
  const { saveGame: persistenceSave } = await import('../persistence/index.js');
  const result = await persistenceSave(slotId, playerState);

  return {
    success: result.success,
    slotId,
    encrypted: result.encrypted,
    compressed: result.compressed,
    error: result.error,
  };
}

/**
 * Compute a checksum for the player state.
 */
function computeChecksum(state: PlayerState): string {
  let hash = 0;
  const str = JSON.stringify(state);
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}
