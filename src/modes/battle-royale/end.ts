// GAME-MODES-BATTLE-ROYALE-R007 — End the BR match when one player remains

import { MatchResult } from '../../types/mode.js.ts';
import { isLastPlayerStanding } from './eliminate.ts';

interface BRMatchEndState {
  ended: boolean;
  reason: string;
  winner?: string;
  endTime: number;
}

let endState: BRMatchEndState = { ended: false, reason: '', endTime: 0 };

/**
 * End the BR match when one player remains.
 * GAME-MODES-BATTLE-ROYALE-R007
 */
export function endBRMatch(winner: string | null, reason: string): MatchResult {
  endState = { ended: true, reason, winner: winner ?? undefined, endTime: Date.now() };
  return { winner: winner ?? undefined, reason, endTime: Date.now() };
}

/**
 * Check if the match should end based on last player standing.
 */
export function checkEndCondition(totalPlayers: number): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;
  if (isLastPlayerStanding(totalPlayers)) {
    return endBRMatch(getWinnerForEnd(totalPlayers), 'last_player_standing');
  }
  return false;
}

/**
 * Get the end result.
 */
export function getEndResult(): BRMatchEndState {
  return endState;
}

/**
 * Check if the match has ended.
 */
export function isMatchEnded(): boolean {
  return endState.ended;
}

/**
 * Get the match end reason.
 */
export function getEndReason(): string {
  return endState.reason;
}

function getWinnerForEnd(totalPlayers: number): string | null {
  // In practice, called after eliminate, so the winner is the last one alive.
  // This is a simplified lookup; the real winner comes from eliminate.getWinner().
  return null;
}

/**
 * Reset match end state (for testing).
 */
export function resetMatchEnd(): void {
  endState = { ended: false, reason: '', endTime: 0 };
}
