// <SPEC-ID>-R005
// GAME-ECONOMY-SHOPS-R005
// Query shop inventory. The game returns the current inventory of a shop.

import { getShop } from './define.js';
import type { ShopItem } from './types.js';

export function queryInventory(shopId: string): ShopItem[] {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  return [...shop.inventory];
}

export function queryItem(shopId: string, itemId: string): ShopItem | undefined {
  const shop = getShop(shopId);
  if (!shop) {
    throw new Error(`Shop not found: ${shopId}`);
  }

  return shop.inventory.find((i) => i.itemId === itemId);
}
