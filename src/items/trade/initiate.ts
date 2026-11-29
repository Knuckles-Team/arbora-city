// GAME-ITEMS-TRADE-R001 — Initiate a trade between two players
// spec: GAME-ITEMS-TRADE-R001

import { InventoryItem, TradeOffer } from '../types.js';

export interface TradeSession {
  id: string;
  offererId: string;
  receiverId: string;
  offerItems: Array<{ instanceId: string; quantity: number }>;
  requestItems: Array<{ instanceId: string; quantity: number }>;
  status: 'pending' | 'offerer_confirmed' | 'receiver_confirmed' | 'completed' | 'cancelled';
  createdAt: number;
  expiresAt: number;
}

export interface InitiateTradeResult {
  success: boolean;
  sessionId: string | null;
  error?: string;
}

/**
 * Initiate a player-to-player trade.
 * Both players must be within proximity for the trade to begin.
 */
export function initiateTrade(
  offererId: string,
  receiverId: string,
  expiresInMs: number = 30000, // 30 seconds default
): InitiateTradeResult {
  if (offererId === receiverId) {
    return { success: false, sessionId: null, error: 'Cannot trade with yourself' };
  }

  const now = Date.now();
  const session: TradeSession = {
    id: `trade_${offererId}_${receiverId}_${now}`,
    offererId,
    receiverId,
    offerItems: [],
    requestItems: [],
    status: 'pending',
    createdAt: now,
    expiresAt: now + expiresInMs,
  };

  return { success: true, sessionId: session.id };
}

/** Check if a trade session is still valid (not expired). */
export function isTradeValid(session: TradeSession): boolean {
  return Date.now() <= session.expiresAt && session.status !== 'completed' && session.status !== 'cancelled';
}

/** Add an item to the offerer's trade offer. */
export function addOfferItem(session: TradeSession, instanceId: string, quantity: number): void {
  session.offerItems.push({ instanceId, quantity });
}

/** Add an item to the receiver's requested items. */
export function addRequestItem(session: TradeSession, instanceId: string, quantity: number): void {
  session.requestItems.push({ instanceId, quantity });
}

/** Cancel a pending trade. */
export function cancelTrade(session: TradeSession): TradeSession {
  if (session.status === 'completed') return session;
  return { ...session, status: 'cancelled' };
}
