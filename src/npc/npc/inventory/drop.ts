// GAME-NPC-INVENTORY-R002

/**
 * Dropping items from NPCs.
 * GAME-NPC-INVENTORY-R002
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { getInventory } from './equip.js';

export interface DroppedItem {
  itemId: string;
  position: Vec3;
  droppedBy: NpcId;
  droppedAt: number;
  quantity: number;
}

const droppedItems: DroppedItem[] = [];

/**
 * Drop items from an NPC.
 * GAME-NPC-INVENTORY-R002
 */
export function dropItem(
  npcId: NpcId,
  itemId: string,
  position: Vec3,
  quantity: number = 1
): DroppedItem {
  const dropped: DroppedItem = {
    itemId,
    position: { ...position },
    droppedBy: npcId,
    droppedAt: Date.now(),
    quantity,
  };
  droppedItems.push(dropped);
  return dropped;
}

export function dropAllOnDeath(
  npcId: NpcId,
  position: Vec3
): DroppedItem[] {
  const inventory = getInventory(npcId);
  const dropped: DroppedItem[] = [];

  for (const item of inventory) {
    if (item.equipped) continue;
    const d = dropItem(npcId, item.itemId, position, item.quantity);
    dropped.push(d);
  }

  return dropped;
}

export function getDroppedItems(): ReadonlyArray<DroppedItem> {
  return [...droppedItems];
}

export function clearDroppedItem(itemId: string): boolean {
  const idx = droppedItems.findIndex(d => d.itemId === itemId);
  if (idx >= 0) {
    droppedItems.splice(idx, 1);
    return true;
  }
  return false;
}

export function clearAllDroppedItems(): void {
  droppedItems.length = 0;
}
