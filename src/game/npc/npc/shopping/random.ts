// GAME-NPC-SHOPPING-R006

/**
 * Random shop selection for an NPC.
 * GAME-NPC-SHOPPING-R006
 */

import type { NpcId } from '../base-types.js';
import { visitShop } from './visit.js';

export interface ShopDefinition {
  id: string;
  name: string;
  category: string;
  hasItems: boolean;
}

const availableShops: ShopDefinition[] = [
  { id: 'shop-weapon', name: 'Weapon Shop', category: 'weapons', hasItems: true },
  { id: 'shop-general', name: 'General Store', category: 'general', hasItems: true },
  { id: 'shop-food', name: 'Restaurant', category: 'food', hasItems: true },
  { id: 'shop-clothing', name: 'Clothing Store', category: 'clothing', hasItems: true },
  { id: 'shop-alcohol', name: 'Bar', category: 'alcohol', hasItems: true },
];

/**
 * Randomly select a shop for an NPC to visit.
 * GAME-NPC-SHOPPING-R006
 */
export function randomShopSelection(
  npcId: NpcId,
  budget: number = 50
): ShopDefinition {
  const shop = availableShops[Math.floor(Math.random() * availableShops.length)];
  visitShop(npcId, shop.id, budget);
  return shop;
}

export function selectShopByCategory(
  npcId: NpcId,
  category: string,
  budget: number = 50
): ShopDefinition {
  const shop = availableShops.find(s => s.category === category);
  if (shop) {
    visitShop(npcId, shop.id, budget);
    return shop;
  }
  // Fallback to random
  return randomShopSelection(npcId, budget);
}

export function addShop(shop: ShopDefinition): void {
  availableShops.push(shop);
}

export function getAllShops(): ReadonlyArray<ShopDefinition> {
  return [...availableShops];
}
