// GAME-NPC-INVENTORY-R003

/**
 * Looting items from an NPC.
 * GAME-NPC-INVENTORY-R003
 */

import type { NpcId, NpcInventoryItem } from '../base-types.js';
import { getInventory, clearInventory } from './equip.js';
import { dropAllOnDeath } from './drop.js';

export interface LootResult {
  npcId: NpcId;
  lootedItems: NpcInventoryItem[];
  droppedItems: ReturnType<typeof dropAllOnDeath>;
}

/**
 * Allow looting items from an NPC.
 * GAME-NPC-INVENTORY-R003
 */
export function lootNpc(
  npcId: NpcId,
  looterPosition: { x: number; y: number; z: number }
): LootResult {
  const inventory = getInventory(npcId);

  if (inventory.length === 0) {
    return { npcId, lootedItems: [], droppedItems: [] };
  }

  // Drop items on the ground
  const dropped = dropAllOnDeath(npcId, looterPosition);

  // Clear the NPC's inventory
  clearInventory(npcId);

  return {
    npcId,
    lootedItems: [...inventory],
    droppedItems: dropped,
  };
}

/**
 * Partial loot from an NPC.
 * GAME-NPC-INVENTORY-R003
 */
export function partialLoot(
  npcId: NpcId,
  itemIds: string[]
): NpcInventoryItem[] {
  const inventory = getInventory(npcId);
  const looted: NpcInventoryItem[] = [];

  for (const itemId of itemIds) {
    const idx = inventory.findIndex(i => i.itemId === itemId);
    if (idx >= 0) {
      looted.push(inventory[idx]);
      inventory.splice(idx, 1);
    }
  }

  return looted;
}
