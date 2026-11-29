// GAME-NPC-SHOPPING-R005

/**
 * Show an NPC carrying purchased items.
 * GAME-NPC-SHOPPING-R005
 */

import type { NpcId, ShopItem } from '../base-types.js';

export interface CarriedItems {
  npcId: NpcId;
  items: ShopItem[];
  totalValue: number;
  acquiredAt: number;
}

const carriedItems = new Map<NpcId, CarriedItems>();

/**
 * Show an NPC carrying purchased items.
 * GAME-NPC-SHOPPING-R005
 */
export function carryPurchasedItem(
  npcId: NpcId,
  item: ShopItem
): CarriedItems {
  let carried = carriedItems.get(npcId);
  if (!carried) {
    carried = { npcId, items: [], totalValue: 0, acquiredAt: Date.now() };
  }

  carried.items.push(item);
  carried.totalValue += item.price;

  carriedItems.set(npcId, carried);
  return carried;
}

export function getCarriedItems(npcId: NpcId): CarriedItems | undefined {
  return carriedItems.get(npcId);
}

export function getCarriedCount(npcId: NpcId): number {
  const carried = carriedItems.get(npcId);
  return carried?.items.length ?? 0;
}

export function clearCarried(npcId: NpcId): void {
  carriedItems.delete(npcId);
}

export function clearAllCarried(): void {
  carriedItems.clear();
}
