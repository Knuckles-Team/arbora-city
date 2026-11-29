// <SPEC-ID>-R003
// GAME-ECONOMY-SHOPS-R003
// Buy item. The game purchases an item from a shop.

import { getShop, getPlacedShop } from './define.js';
import type { ShopItem } from './types.js';

export interface BuyResult {
  itemId: string;
  price: number;
  shopId: string;
}

export function buyItem(shopId: string, itemId: string): BuyResult | null {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  const itemIndex = shop.inventory.findIndex((i) => i.itemId === itemId);
  if (itemIndex === -1) {
    return null;
  }

  const item = shop.inventory[itemIndex];
  if (item.stock <= 0) {
    return null;
  }

  // Remove from stock
  shop.inventory[itemIndex] = { ...item, stock: item.stock - 1 };

  return {
    itemId: item.itemId,
    price: item.price,
    shopId,
  };
}
