// GAME-NPC-TRADE-R001

/**
 * Trade menu operations.
 * GAME-NPC-TRADE-R001
 */

import type { NpcId } from '../base-types.js';

export interface TradeItem {
  itemId: string;
  quantity: number;
  pricePerUnit: number;
}

export interface TradeSession {
  sessionId: string;
  playerNpcId: NpcId;
  merchantNpcId: NpcId;
  items: TradeItem[];
  totalPrice: number;
  active: boolean;
  createdAt: number;
}

const activeSessions = new Map<string, TradeSession>();
let sessionIdCounter = 0;

export { activeSessions };

/**
 * Open the trade menu with an NPC.
 * GAME-NPC-TRADE-R001
 */
export function openTradeMenu(
  playerNpcId: NpcId,
  merchantNpcId: NpcId,
  availableItems: TradeItem[]
): TradeSession {
  const session: TradeSession = {
    sessionId: `trade-${++sessionIdCounter}`,
    playerNpcId,
    merchantNpcId,
    items: [...availableItems],
    totalPrice: calculateTotal(availableItems),
    active: true,
    createdAt: Date.now(),
  };
  activeSessions.set(session.sessionId, session);
  return session;
}

export function getActiveTrade(sessionId: string): TradeSession | undefined {
  return activeSessions.get(sessionId);
}

export function getAllActiveTrades(): TradeSession[] {
  return Array.from(activeSessions.values()).filter(s => s.active);
}

export function getMerchantTrades(merchantNpcId: NpcId): TradeSession[] {
  return getAllActiveTrades().filter(s => s.merchantNpcId === merchantNpcId);
}

function calculateTotal(items: TradeItem[]): number {
  return items.reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0);
}
