// <SPEC-ID>-R004
// GAME-ECONOMY-SHOPS-R004
// Sell item. The game sells an item to a shop.

import { getShop } from './define.js';
import type { ShopItem } from './types.js';

export interface SellResult {
  itemId: string;
  price: number;
  shopId: string;
}

export function sellItem(shopId: string, item: ShopItem): SellResult | null {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  if (shop.shopType !== item.category) {
    return null;
  }

  const existingIndex = shop.inventory.findIndex(
    (i) => i.itemId === item.itemId,
  );

  if (existingIndex >= 0) {
    // Restock existing item
    shop.inventory[existingIndex] = {
      ...shop.inventory[existingIndex],
      stock: shop.inventory[existingIndex].stock + item.stock,
    };
  } else {
    shop.inventory.push({
      ...item,
      sellPrice: Math.floor(item.price * 0.7),
    });
  }

  return {
    itemId: item.itemId,
    price: item.sellPrice ?? Math.floor(item.price * 0.7),
    shopId,
  };
}
