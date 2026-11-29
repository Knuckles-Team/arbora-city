// <SPEC-ID>-R001
// GAME-ECONOMY-SHOPS-R001
// Define shop. The game creates a shop definition.

import type { ShopItem } from './types.js';

export interface ShopDefinition {
  id: string;
  name: string;
  shopType: ShopType;
  inventory: ShopItem[];
  location?: ShopLocation;
  createdAt: number;
}

export type ShopType = 'weapon' | 'armor' | 'health' | 'consumable' | 'special' | 'blackmarket';

export interface ShopLocation {
  x: number;
  y: number;
  z: number;
}

let nextId = 0;
const shops = new Map<string, ShopDefinition>();

export function defineShop(
  id: string,
  name: string,
  shopType: ShopType,
  inventory: ShopItem[] = [],
  location?: ShopLocation,
): ShopDefinition {
  if (shops.has(id)) {
    throw new Error(`Shop already exists: ${id}`);
  }

  const shop: ShopDefinition = {
    id,
    name,
    shopType,
    inventory,
    location,
    createdAt: Date.now(),
  };

  shops.set(id, shop);
  return shop;
}

export function getShop(id: string): ShopDefinition | undefined {
  return shops.get(id);
}

export function listShops(): ShopDefinition[] {
  return [...shops.values()];
}
