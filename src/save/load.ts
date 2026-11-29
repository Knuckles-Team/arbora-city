// <GAME-SAVE-LOAD-R003>-R003
import type { LoadResult } from '../persistence/types.js';

/**
 * Load a saved game from a slot.
 * @param slotId - The save slot identifier.
 * @returns The loaded game data and metadata.
 */
export async function loadGame(slotId: string): Promise<LoadResult> {
  // Validate the slot exists
  const { slotExists } = await import('./create.js');
  if (!slotExists(slotId)) {
    return {
      success: false,
      error: { code: 'SLOT_NOT_FOUND', message: `Save slot "${slotId}" does not exist` },
    };
  }

  // Delegate to persistence layer
  const { loadGame: persistenceLoad } = await import('../persistence/index.js');
  const result = await persistenceLoad(slotId);

  return result;
}
