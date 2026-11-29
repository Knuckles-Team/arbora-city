// GAME-NPC-TRADE-R004

/**
 * Complete a trade and exchange items and currency.
 * GAME-NPC-TRADE-R004
 */

import type { NpcId } from '../base-types.js';
import type { TradeItem } from './open.js';
import { getActiveTrade, activeSessions } from './open.js';
import { getSelectedItemsForSession } from './select.js';
import { calculateTradePrice } from './price.js';

export interface TradeCompletion {
  sessionId: string;
  playerNpcId: NpcId;
  merchantNpcId: NpcId;
  items: TradeItem[];
  totalPrice: number;
  completedAt: number;
  success: boolean;
}

export interface PlayerTradeData {
  npcId: NpcId;
  currency: number;
  inventory: TradeItem[];
}

export interface MerchantTradeData {
  npcId: NpcId;
  currency: number;
  inventory: TradeItem[];
}

/**
 * Complete a trade and exchange items and currency.
 * GAME-NPC-TRADE-R004
 */
export function completeTrade(
  sessionId: string,
  playerData: PlayerTradeData,
  merchantData: MerchantTradeData,
  reputation: number = 0
): TradeCompletion {
  const session = getActiveTrade(sessionId);
  if (!session) {
    return {
      sessionId,
      playerNpcId: '',
      merchantNpcId: '',
      items: [],
      totalPrice: 0,
      completedAt: Date.now(),
      success: false,
    };
  }

  const selectedItems = getSelectedItemsForSession(sessionId);
  if (selectedItems.length === 0) {
    return {
      sessionId,
      playerNpcId: playerData.npcId,
      merchantNpcId: merchantData.npcId,
      items: [],
      totalPrice: 0,
      completedAt: Date.now(),
      success: false,
    };
  }

  const priceCalc = calculateTradePrice(selectedItems.map(s => {
    const found = session.items.find(i => i.itemId === s.itemId);
    return found || { itemId: s.itemId, quantity: s.quantity, pricePerUnit: 0 };
  }), reputation);

  if (priceCalc.totalPrice > playerData.currency) {
    return {
      sessionId,
      playerNpcId: playerData.npcId,
      merchantNpcId: merchantData.npcId,
      items: [],
      totalPrice: 0,
      completedAt: Date.now(),
      success: false,
    };
  }

  playerData.currency -= priceCalc.totalPrice;
  merchantData.currency += priceCalc.totalPrice;

  session.active = false;

  return {
    sessionId,
    playerNpcId: playerData.npcId,
    merchantNpcId: merchantData.npcId,
    items: selectedItems.map(s => {
      const found = session.items.find(i => i.itemId === s.itemId);
      return found || { itemId: s.itemId, quantity: s.quantity, pricePerUnit: 0 };
    }),
    totalPrice: priceCalc.totalPrice,
    completedAt: Date.now(),
    success: true,
  };
}

export function getCompletedTrades(): TradeCompletion[] {
  const result: TradeCompletion[] = [];
  for (const session of activeSessions.values()) {
    if (!session.active && session.totalPrice > 0) {
      result.push({
        sessionId: session.sessionId,
        playerNpcId: session.playerNpcId,
        merchantNpcId: session.merchantNpcId,
        items: session.items,
        totalPrice: session.totalPrice,
        completedAt: session.createdAt,
        success: true,
      });
    }
  }
  return result;
}
