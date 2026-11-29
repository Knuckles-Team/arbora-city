// <GAME-PERSISTENCE-R007>-R007
import type { SaveSlotMetadata } from '../persistence/types.js';

/**
 * In-memory list of save slots.
 * In production, this would query IndexedDB directly.
 */
const saveSlots: SaveSlotMetadata[] = [];

/**
 * List all available save files.
 * @returns Array of save slot metadata.
 */
export function listSaves(): SaveSlotMetadata[] {
  return [...saveSlots];
}

/**
 * Register a save slot in the listing.
 * Called by save/load operations to keep the list in sync.
 */
export function registerSaveSlot(metadata: SaveSlotMetadata): void {
  const existingIndex = saveSlots.findIndex((s) => s.slotId === metadata.slotId);
  if (existingIndex >= 0) {
    saveSlots[existingIndex] = metadata;
  } else {
    saveSlots.push(metadata);
  }
}

/**
 * Remove a save slot from the listing.
 */
export function unregisterSaveSlot(slotId: string): void {
  const index = saveSlots.findIndex((s) => s.slotId === slotId);
  if (index >= 0) {
    saveSlots.splice(index, 1);
  }
}
