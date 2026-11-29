// GAME-ECONOMY-BLACKMARKET-R002 — Sell restricted items at a black market
// spec: GAME-ECONOMY-BLACKMARKET-R002

import { InventoryItem } from '../../../items/items/types.js';
import { BlackMarketShop, BlackMarketItem, getShop } from './define.js';

export interface SellResult {
  success: boolean;
  shopId: string;
  itemId: string;
  amount: number;
  wantedIncrease: number;
  error?: string;
}

/**
 * Sell an item to a black market shop.
 * Returns the sale amount and the wanted level increase.
 */
export function sellToBlackMarket(
  inventory: Map<string, InventoryItem>,
  shopId: string,
  itemDefinitionId: string,
  quantity: number,
  wantedLevel: number,
): SellResult {
  const shop = getShop(shopId);
  if (!shop) {
    return { success: false, shopId, itemId: itemDefinitionId, amount: 0, wantedIncrease: 0, error: `Black market shop ${shopId} not found` };
  }

  if (!shop.isActive) {
    return { success: false, shopId, itemId: itemDefinitionId, amount: 0, wantedIncrease: 0, error: `Shop ${shopId} is not active` };
  }

  // Find a matching restricted item in the shop
  const shopItem = shop.items.find(i => i.itemId === itemDefinitionId);
  if (!shopItem) {
    return { success: false, shopId, itemId: itemDefinitionId, amount: 0, wantedIncrease: 0, error: `Item ${itemDefinitionId} is not sold at this shop` };
  }

  // Find the item in inventory
  let targetItem: InventoryItem | null = null;
  for (const item of inventory.values()) {
    if (item.definitionId === itemDefinitionId && item.quantity >= quantity) {
      targetItem = item;
      break;
    }
  }

  if (!targetItem) {
    return { success: false, shopId, itemId: itemDefinitionId, amount: 0, wantedIncrease: 0, error: `Player does not have ${quantity} of ${itemDefinitionId}` };
  }

  // Process the sale
  targetItem.quantity -= quantity;
  if (targetItem.quantity <= 0) {
    inventory.delete(targetItem.instanceId);
  }

  return {
    success: true,
    shopId,
    itemId: itemDefinitionId,
    amount: shopItem.basePrice * quantity,
    wantedIncrease: shopItem.wantedIncrease,
  };
}
