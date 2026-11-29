// GAME-ECONOMY-BLACKMARKET-R003 — Buy restricted items at a black market
// spec: GAME-ECONOMY-BLACKMARKET-R003

import { InventoryItem } from '../../../items/items/types.js';
import { BlackMarketShop, BlackMarketItem, getShop } from './define.js';

export interface BuyResult {
  success: boolean;
  shopId: string;
  itemId: string;
  amount: number;
  newItemId: string;
  wantedIncrease: number;
  error?: string;
}

/**
 * Buy a restricted item from a black market shop.
 * Returns the new item instance ID and wanted level increase.
 */
export function buyFromBlackMarket(
  inventory: Map<string, InventoryItem>,
  shopId: string,
  itemId: string,
  amount: number,
  currentBalance: number,
  wantedLevel: number,
): BuyResult {
  const shop = getShop(shopId);
  if (!shop) {
    return { success: false, shopId, itemId, amount: 0, newItemId: '', wantedIncrease: 0, error: `Shop ${shopId} not found` };
  }

  const shopItem = shop.items.find(i => i.itemId === itemId);
  if (!shopItem) {
    return { success: false, shopId, itemId, amount: 0, newItemId: '', wantedIncrease: 0, error: `Item ${itemId} not available at shop ${shopId}` };
  }

  const totalCost = shopItem.basePrice * amount;
  if (currentBalance < totalCost) {
    return { success: false, shopId, itemId, amount: 0, newItemId: '', wantedIncrease: 0, error: `Insufficient funds: need ${totalCost}, have ${currentBalance}` };
  }

  // Create the item instance
  const newId = `bm_${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newItem: InventoryItem = {
    instanceId: newId,
    definitionId: itemId,
    quantity: 1,
    durability: 0,
    customData: { source: 'blackmarket', shopId },
    equipped: false,
    slotType: null,
  };

  inventory.set(newId, newItem);

  return {
    success: true,
    shopId,
    itemId,
    amount: totalCost,
    newItemId: newId,
    wantedIncrease: shopItem.wantedIncrease,
  };
}
