// GAME-NPC-SHOPPING-R002

/**
 * Shop browsing by an NPC.
 * GAME-NPC-SHOPPING-R002
 */

import type { NpcId, ShopItem } from '../base-types.js';
import { getActiveSession } from './visit.js';

export interface BrowseResult {
  npcId: NpcId;
  itemsBrowsed: number;
  itemsAvailable: number;
  sessionActive: boolean;
}

/**
 * Have an NPC browse items at a shop.
 * GAME-NPC-SHOPPING-R002
 */
export function browseItems(
  npcId: NpcId,
  shopItems: ShopItem[],
  count: number = 3
): BrowseResult {
  const session = getActiveSession(npcId);
  if (!session) {
    return { npcId, itemsBrowsed: 0, itemsAvailable: 0, sessionActive: false };
  }

  session.state = 'browsing';
  const browseCount = Math.min(count, shopItems.length);
  for (let i = 0; i < browseCount; i++) {
    session.items.push(shopItems[Math.floor(Math.random() * shopItems.length)]);
  }

  return {
    npcId,
    itemsBrowsed: browseCount,
    itemsAvailable: shopItems.length,
    sessionActive: true,
  };
}

export function browseRandomCount(
  npcId: NpcId,
  shopItems: ShopItem[]
): BrowseResult {
  const randomCount = Math.floor(Math.random() * 3) + 1;
  return browseItems(npcId, shopItems, randomCount);
}
