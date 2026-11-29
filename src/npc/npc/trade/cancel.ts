// GAME-NPC-TRADE-R005

/**
 * Cancel a trade in progress.
 * GAME-NPC-TRADE-R005
 */

import type { NpcId } from '../base-types.js';
import { getActiveTrade, activeSessions } from './open.js';
import { clearSelectedForSession } from './select.js';

export interface TradeCancellation {
  sessionId: string;
  reason: string;
  cancelledAt: number;
  success: boolean;
}

/**
 * Cancel a trade in progress.
 * GAME-NPC-TRADE-R005
 */
export function cancelTrade(
  sessionId: string,
  reason: string = 'player_request'
): TradeCancellation {
  const session = getActiveTrade(sessionId);
  if (!session) {
    return {
      sessionId,
      reason,
      cancelledAt: Date.now(),
      success: false,
    };
  }

  if (!session.active) {
    return {
      sessionId,
      reason: 'already_completed',
      cancelledAt: Date.now(),
      success: false,
    };
  }

  session.active = false;
  clearSelectedForSession(sessionId);

  return {
    sessionId,
    reason,
    cancelledAt: Date.now(),
    success: true,
  };
}

export function cancelByPlayer(playerNpcId: NpcId, reason: string = 'player_request'): TradeCancellation[] {
  const results: TradeCancellation[] = [];
  for (const session of activeSessions.values()) {
    if (session.playerNpcId === playerNpcId && session.active) {
      results.push(cancelTrade(session.sessionId, reason));
    }
  }
  return results;
}

export function cancelByMerchant(merchantNpcId: NpcId, reason: string = 'merchant_close'): TradeCancellation[] {
  const results: TradeCancellation[] = [];
  for (const session of activeSessions.values()) {
    if (session.merchantNpcId === merchantNpcId && session.active) {
      results.push(cancelTrade(session.sessionId, reason));
    }
  }
  return results;
}
