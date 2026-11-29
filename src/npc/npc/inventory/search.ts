// GAME-NPC-INVENTORY-R004

/**
 * Searching an NPC for items.
 * GAME-NPC-INVENTORY-R004
 */

import type { NpcId, NpcInventoryItem } from '../base-types.js';
import { getInventory } from './equip.js';

export interface SearchResult {
  npcId: NpcId;
  foundItems: NpcInventoryItem[];
  hiddenItems: NpcInventoryItem[];
  searchTime: number;
}

/**
 * Allow searching an NPC for items.
 * GAME-NPC-INVENTORY-R004
 */
export function searchNpc(
  npcId: NpcId,
  searchDepth: number = 1
): SearchResult {
  const inventory = getInventory(npcId);
  const found: NpcInventoryItem[] = [];
  const hidden: NpcInventoryItem[] = [];

  for (const item of inventory) {
    if (item.equipSlot === null || item.equipSlot === undefined) {
      // Hidden in bag
      if (searchDepth >= 2) {
        found.push(item);
      } else {
        hidden.push(item);
      }
    } else {
      // Equipped items are visible
      found.push(item);
    }
  }

  return {
    npcId,
    foundItems: found,
    hiddenItems: hidden,
    searchTime: Date.now(),
  };
}

/**
 * Get all items (including hidden).
 * GAME-NPC-INVENTORY-R004
 */
export function getAllItems(npcId: NpcId): NpcInventoryItem[] {
  return getInventory(npcId);
}
