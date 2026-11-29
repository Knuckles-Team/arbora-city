// GAME-NPC-INVENTORY-R001

/**
 * Equipping items on NPCs.
 * GAME-NPC-INVENTORY-R001
 */

import type { NpcId, NpcInventoryItem, NpcSlot } from '../base-types.js';

export interface EquippedItem {
  npcId: NpcId;
  slot: NpcSlot;
  itemId: string;
  equipped: boolean;
  equipSlot?: NpcSlot | null;
  durability?: number;
}

const equippedItems = new Map<NpcId, Map<NpcSlot, EquippedItem>>();
const npcInventories = new Map<NpcId, NpcInventoryItem[]>();

/**
 * Equip items on an NPC.
 * GAME-NPC-INVENTORY-R001
 */
export function equipItem(
  npcId: NpcId,
  itemId: string,
  slot: NpcSlot
): EquippedItem {
  if (!npcInventories.has(npcId)) {
    npcInventories.set(npcId, []);
  }

  // Check if item is in inventory
  const inv = npcInventories.get(npcId)!;
  const existingItem = inv.find(i => i.itemId === itemId);
  if (!existingItem) {
    throw new Error(`Item '${itemId}' not found in NPC inventory`);
  }

  const eq: EquippedItem = {
    npcId,
    slot,
    itemId,
    equipped: true,
  };

  if (!equippedItems.has(npcId)) {
    equippedItems.set(npcId, new Map());
  }
  equippedItems.get(npcId)!.set(slot, eq);

  existingItem.equipped = true;
  existingItem.equipSlot = slot;
  return eq;
}

export function getEquippedItem(npcId: NpcId, slot: NpcSlot): EquippedItem | undefined {
  return equippedItems.get(npcId)?.get(slot);
}

export function getEquippedForNpc(npcId: NpcId): EquippedItem[] {
  const slots = equippedItems.get(npcId);
  if (!slots) return [];
  return Array.from(slots.values());
}

export function getInventory(npcId: NpcId): NpcInventoryItem[] {
  return npcInventories.get(npcId) ?? [];
}

export function setInventory(npcId: NpcId, items: NpcInventoryItem[]): void {
  npcInventories.set(npcId, items);
}

export function unequipItem(npcId: NpcId, slot: NpcSlot): boolean {
  const items = equippedItems.get(npcId);
  if (!items) return false;
  const eq = items.get(slot);
  if (!eq) return false;
  items.delete(slot);
  eq.equipped = false;
  eq.equipSlot = null;
  const stored = npcInventories.get(npcId)?.find((i) => i.itemId === eq.itemId);
  if (stored) {
    stored.equipped = false;
    stored.equipSlot = null;
  }
  return true;
}

export function clearInventory(npcId: NpcId): void {
  npcInventories.delete(npcId);
  equippedItems.delete(npcId);
}
