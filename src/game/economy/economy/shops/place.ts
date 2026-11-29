// <SPEC-ID>-R002
// GAME-ECONOMY-SHOPS-R002
// Place shop. The game places a shop on the map.

import { getShop } from './define.js';
import type { ShopLocation } from './define.js';

export interface PlacedShop {
  shopId: string;
  location: ShopLocation;
  isActive: boolean;
}

const placedShops = new Map<string, PlacedShop>();

export function placeShop(shopId: string, location: ShopLocation): PlacedShop {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  const placed: PlacedShop = {
    shopId,
    location,
    isActive: true,
  };

  placedShops.set(shopId, placed);
  return placed;
}

export function getPlacedShop(shopId: string): PlacedShop | undefined {
  return placedShops.get(shopId);
}
