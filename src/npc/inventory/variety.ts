// GAME-NPC-INVENTORY-R005

/**
 * Item variety for NPCs.
 * GAME-NPC-INVENTORY-R005
 */

import type { NpcId, NpcInventoryItem } from '../base-types.js';
import { setInventory } from './equip.js';

export interface ItemPool {
  category: string;
  items: { itemId: string; weight: number }[];
}

const itemPools: ItemPool[] = [
  {
    category: 'weapons',
    items: [
      { itemId: 'knife', weight: 30 },
      { itemId: 'bat', weight: 20 },
      { itemId: 'pistol', weight: 10 },
      { itemId: 'shotgun', weight: 5 },
      { itemId: 'rifle', weight: 3 },
    ],
  },
  {
    category: 'consumables',
    items: [
      { itemId: 'health_pack', weight: 25 },
      { itemId: 'energy_drink', weight: 20 },
      { itemId: 'bread', weight: 15 },
      { itemId: 'water', weight: 20 },
    ],
  },
  {
    category: 'misc',
    items: [
      { itemId: 'flashlight', weight: 10 },
      { itemId: 'lockpick', weight: 8 },
      { itemId: 'radar', weight: 3 },
      { itemId: 'map', weight: 12 },
    ],
  },
];

/**
 * Assign varied items to an NPC.
 * GAME-NPC-INVENTORY-R005
 */
export function assignVariedItems(
  npcId: NpcId,
  count: number = 3
): NpcInventoryItem[] {
  const items: NpcInventoryItem[] = [];

  for (let i = 0; i < count; i++) {
    const pool = itemPools[Math.floor(Math.random() * itemPools.length)];
    const item = weightedRandom(pool.items);
    if (item) {
      items.push({
        itemId: item.itemId,
        quantity: 1,
        equipSlot: pool.category === 'weapons' ? 'weapon' : null,
        equipped: false,
      });
    }
  }

  setInventory(npcId, items);
  return items;
}

/**
 * Add a custom item pool.
 * GAME-NPC-INVENTORY-R005
 */
export function addItemPool(pool: ItemPool): void {
  itemPools.push(pool);
}

/**
 * Clear all custom item pools (for testing isolation).
 */
export function clearAllItemPools(): void {
  itemPools.length = 0;
  // Re-initialize with defaults
  itemPools.push(
    {
      category: 'weapons',
      items: [
        { itemId: 'knife', weight: 30 },
        { itemId: 'bat', weight: 20 },
        { itemId: 'pistol', weight: 10 },
        { itemId: 'shotgun', weight: 5 },
        { itemId: 'rifle', weight: 3 },
      ],
    },
    {
      category: 'consumables',
      items: [
        { itemId: 'health_pack', weight: 25 },
        { itemId: 'energy_drink', weight: 20 },
        { itemId: 'bread', weight: 15 },
        { itemId: 'water', weight: 20 },
      ],
    },
    {
      category: 'misc',
      items: [
        { itemId: 'flashlight', weight: 10 },
        { itemId: 'lockpick', weight: 8 },
        { itemId: 'radar', weight: 3 },
        { itemId: 'map', weight: 12 },
      ],
    }
  );
}

/**
 * Assign items by category.
 * GAME-NPC-INVENTORY-R005
 */
export function assignItemsByCategory(
  npcId: NpcId,
  category: string,
  count: number = 1
): NpcInventoryItem[] {
  const pool = itemPools.find(p => p.category === category);
  if (!pool) {
    return [];
  }

  const items: NpcInventoryItem[] = [];
  for (let i = 0; i < count; i++) {
    const item = weightedRandom(pool.items);
    if (item) {
      items.push({
        itemId: item.itemId,
        quantity: 1,
        equipSlot: category === 'weapons' ? 'weapon' : null,
        equipped: false,
      });
    }
  }

  setInventory(npcId, items);
  return items;
}

function weightedRandom(items: { itemId: string; weight: number }[]): { itemId: string; weight: number } | null {
  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1] || null;
}
