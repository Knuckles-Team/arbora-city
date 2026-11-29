// <SPEC-ID>-R007
// GAME-ECONOMY-SHOPS-R007
// Set shop prices. The game sets the sell price for items in a shop.

import { getShop } from './define.js';
import type { ShopItem } from './types.js';

export interface PriceUpdate {
  itemId: string;
  oldPrice: number;
  newPrice: number;
}

export function setItemPrice(
  shopId: string,
  itemId: string,
  newPrice: number,
): PriceUpdate | null {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  const itemIndex = shop.inventory.findIndex((i) => i.itemId === itemId);
  if (itemIndex === -1) {
    return null;
  }

  if (newPrice < 0) {
    throw new Error('Price cannot be negative');
  }

  const oldPrice = shop.inventory[itemIndex].price;
  shop.inventory[itemIndex] = {
    ...shop.inventory[itemIndex],
    price: newPrice,
  };

  return { itemId, oldPrice, newPrice };
}
