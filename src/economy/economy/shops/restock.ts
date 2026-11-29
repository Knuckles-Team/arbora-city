// <SPEC-ID>-R006
// GAME-ECONOMY-SHOPS-R006
// Restock a shop. The game restocks a shop's inventory.

import { getShop } from './define.js';
import type { ShopItem } from './types.js';

export interface RestockResult {
  shopId: string;
  restockedItems: ShopItem[];
}

export function restockShop(
  shopId: string,
  restockItems: ShopItem[],
): RestockResult {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  const restocked: ShopItem[] = [];

  for (const item of restockItems) {
    const existingIndex = shop.inventory.findIndex(
      (i) => i.itemId === item.itemId,
    );

    if (existingIndex >= 0) {
      shop.inventory[existingIndex] = {
        ...shop.inventory[existingIndex],
        stock: shop.inventory[existingIndex].stock + item.stock,
        price: item.price,
      };
      restocked.push(shop.inventory[existingIndex]);
    } else {
      const newItem: ShopItem = {
        ...item,
        sellPrice: Math.floor(item.price * 0.7),
      };
      shop.inventory.push(newItem);
      restocked.push(newItem);
    }
  }

  return { shopId, restockedItems: restocked };
}
