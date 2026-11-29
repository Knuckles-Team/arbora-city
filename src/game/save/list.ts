// <GAME-SAVE-LOAD-R005>-R005
import type { SaveSlotMetadata } from '../persistence/types.js';
import { getAllSlots } from './create.js';

/**
 * List all save slots with their metadata.
 * @returns Array of save slot metadata.
 */
export function listSaveSlots(): SaveSlotMetadata[] {
  return getAllSlots();
}
