// GAME-NPC-SHOPPING-R003

/**
 * Shop purchase by an NPC.
 * GAME-NPC-SHOPPING-R003
 */

import type { NpcId } from '../base-types.js';
import { getActiveSession } from './visit.js';
import { spendMoney } from './spend.js';

export interface PurchaseResult {
  npcId: NpcId;
  itemId: string;
  price: number;
  successful: boolean;
  reason?: string;
}

/**
 * Have an NPC buy an item from a shop.
 * GAME-NPC-SHOPPING-R003
 */
export function buyItem(
  npcId: NpcId,
  itemId: string,
  price: number
): PurchaseResult {
  const session = getActiveSession(npcId);
  if (!session) {
    return { npcId, itemId, price, successful: false, reason: 'no_active_session' };
  }

  if (session.budget < price) {
    return {
      npcId,
      itemId,
      price,
      successful: false,
      reason: 'insufficient_funds',
    };
  }

  const spent = spendMoney(npcId, price);
  if (!spent) {
    return {
      npcId,
      itemId,
      price,
      successful: false,
      reason: 'spend_failed',
    };
  }

  session.currentStep++;
  return {
    npcId,
    itemId,
    price,
    successful: true,
  };
}

export function buyAll(
  npcId: NpcId,
  items: { itemId: string; price: number }[]
): PurchaseResult[] {
  return items.map(item => buyItem(npcId, item.itemId, item.price));
}
