// spec: GAME-PLAYER-INVENTORY-R001
// spec: GAME-PLAYER-INVENTORY-R002
// spec: GAME-PLAYER-INVENTORY-R003
// spec: GAME-PLAYER-INVENTORY-R004
// spec: GAME-PLAYER-INVENTORY-R005
// spec: GAME-PLAYER-INVENTORY-R006
// spec: GAME-PLAYER-INVENTORY-R007
// spec: GAME-PLAYER-INVENTORY-R008

import { type InventoryItem, type ItemId } from './types.js';

const MAX_INVENTORY_SIZE = 500;
const inventory: Map<string, InventoryItem> = new Map();
let nextSlotIndex = 0;

export function loadInventory(_playerId: string): InventoryItem[] {
  return Array.from(inventory.values()).filter((item) => item.slotIndex < MAX_INVENTORY_SIZE);
}

export function addItem(
  playerId: string,
  itemId: ItemId,
  quantity: number = 1,
): InventoryItem | null {
  const currentCount = inventory.size;
  if (currentCount >= MAX_INVENTORY_SIZE) return null;

  const existingItem = Array.from(inventory.values()).find(
    (item) => item.id === itemId && item.equipped === false,
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    return existingItem;
  }

  const slotIndex = nextSlotIndex++;
  const item: InventoryItem = {
    id: itemId,
    slotIndex,
    equipped: false,
    quantity,
  };
  const key = `${playerId}-${slotIndex}`;
  inventory.set(key, item);
  return item;
}

export function removeItem(_playerId: string, itemId: ItemId): boolean {
  for (const [key, item] of inventory.entries()) {
    if (item.id === itemId) {
      inventory.delete(key);
      return true;
    }
  }
  return false;
}

export function equipItem(_playerId: string, itemId: ItemId): InventoryItem | null {
  for (const item of inventory.values()) {
    if (item.id === itemId && !item.equipped) {
      item.equipped = true;
      return item;
    }
  }
  return null;
}

export function unequipItem(_playerId: string, itemId: ItemId): InventoryItem | null {
  for (const item of inventory.values()) {
    if (item.id === itemId && item.equipped) {
      item.equipped = false;
      return item;
    }
  }
  return null;
}

export function displayInventory(
  playerId: string,
  sortBy: 'name' | 'slot' = 'slot',
): InventoryItem[] {
  const items = loadInventory(playerId);
  if (sortBy === 'name') {
    return items.slice().sort((a, b) => a.id.localeCompare(b.id));
  }
  return items.slice().sort((a, b) => a.slotIndex - b.slotIndex);
}

export function searchInventory(
  playerId: string,
  searchQuery: string,
): InventoryItem[] {
  const items = loadInventory(playerId);
  return items.filter((item) => item.id.toLowerCase().includes(searchQuery.toLowerCase()));
}

export function moveItem(
  _playerId: string,
  fromItemId: ItemId,
  toSlotIndex: number,
): InventoryItem | null {
  for (const item of inventory.values()) {
    if (item.id === fromItemId) {
      if (toSlotIndex < 0 || toSlotIndex >= MAX_INVENTORY_SIZE) return null;
      item.slotIndex = toSlotIndex;
      return item;
    }
  }
  return null;
}
