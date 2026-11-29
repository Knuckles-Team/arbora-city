// GAME-ITEMS-TRADE-R002 — Confirm a player's trade items
// spec: GAME-ITEMS-TRADE-R002

import { type TradeSession } from './initiate.js';

export interface TradeConfirmResult {
  success: boolean;
  sessionId: string;
  confirmedBy: 'offerer' | 'receiver' | 'both';
  status: TradeSession['status'];
  error?: string;
}

/**
 * Confirm a trade from the offerer's side.
 */
export function confirmTrade(
  session: TradeSession,
  side: 'offerer' | 'receiver',
): TradeConfirmResult {
  if (session.status === 'completed' || session.status === 'cancelled') {
    return { success: false, sessionId: session.id, confirmedBy: side, status: session.status, error: `Trade is already ${session.status}` };
  }

  if (session.expiresAt < Date.now()) {
    return { success: false, sessionId: session.id, confirmedBy: side, status: 'cancelled', error: 'Trade has expired' };
  }

  if (side === 'offerer' && session.offerItems.length === 0) {
    return { success: false, sessionId: session.id, confirmedBy: side, status: session.status, error: 'Offerer has no items to trade' };
  }

  if (side === 'receiver' && session.requestItems.length === 0) {
    return { success: false, sessionId: session.id, confirmedBy: side, status: session.status, error: 'Receiver has no items to trade' };
  }

  if (side === 'offerer') {
    session.status = 'offerer_confirmed';
  } else {
    session.status = 'receiver_confirmed';
  }

  const confirmedBy: 'offerer' | 'receiver' | 'both' =
    session.status === 'offerer_confirmed' ? 'offerer' :
    session.status === 'receiver_confirmed' ? 'receiver' :
    'both';

  return {
    success: true,
    sessionId: session.id,
    confirmedBy,
    status: session.status,
  };
}

/** Check if both sides have confirmed. */
export function bothConfirmed(session: TradeSession): boolean {
  return session.status === 'completed';
}

/** Check if either side has confirmed. */
export function eitherConfirmed(session: TradeSession): boolean {
  return session.status === 'offerer_confirmed' || session.status === 'receiver_confirmed';
}
