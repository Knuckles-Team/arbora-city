// <GAME-SAVE-LOAD-R001>-R001
import type { SaveSlotId, SaveSlotMetadata, PlayerState, SaveResult } from '../persistence/types.js';

/**
 * Maximum number of save slots allowed per player.
 */
export const MAX_SAVE_SLOTS = 10;

/**
 * In-memory save slot registry.
 */
const slotRegistry: Map<SaveSlotId, SaveSlotMetadata> = new Map();

/**
 * Create a new save slot.
 * @param playerName - The name of the player creating the slot.
 * @param position - The initial player position.
 * @returns The created slot metadata.
 */
export function createSaveSlot(
  playerName: string,
  position: { x: number; y: number; z: number },
  slotId?: SaveSlotId,
): { slotId: SaveSlotId; metadata: SaveSlotMetadata } {
  const id = slotId ?? `slot-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

  if (slotRegistry.size >= MAX_SAVE_SLOTS) {
    throw new Error(`Maximum save slots (${MAX_SAVE_SLOTS}) reached`);
  }

  const now = Date.now();
  const metadata: SaveSlotMetadata = {
    slotId: id,
    version: 1,
    createdAt: now,
    modifiedAt: now,
    playerState: {
      playerId: id,
      playerName,
      position,
      health: 100,
      armor: 0,
      money: 0,
      score: 0,
    },
    checksum: '',
  };

  slotRegistry.set(id, metadata);
  return { slotId: id, metadata };
}

/**
 * Check if a save slot already exists.
 * @param slotId - The slot identifier.
 * @returns True if the slot exists.
 */
export function slotExists(slotId: SaveSlotId): boolean {
  return slotRegistry.has(slotId);
}

/**
 * Get all registered save slots.
 * @returns Array of slot metadata.
 */
export function getAllSlots(): SaveSlotMetadata[] {
  return Array.from(slotRegistry.values());
}

/**
 * Remove a save slot from the registry.
 * @param slotId - The slot identifier.
 */
export function removeSlot(slotId: SaveSlotId): void {
  slotRegistry.delete(slotId);
}
