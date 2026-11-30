// GAME-MODES-KING-OF-HILL-R007 — End the KOTH match after a timer

import { MatchResult } from '../../types/mode.js.ts';
import { getKOTHState, KOTHMatchState } from './start.ts';
import { getRedScore, getBlueScore } from './score.ts';

export interface KOTHMatchEndState {
  ended: boolean;
  reason: string;
  winner?: 'red' | 'blue';
  endTime: number;
}

let endState: KOTHMatchEndState = { ended: false, reason: '', endTime: 0 };

/**
 * End the KOTH match after a timer.
 * GAME-MODES-KING-OF-HILL-R007
 */
export function endKOTHMatch(reason: string, winner?: 'red' | 'blue'): MatchResult {
  endState = { ended: true, reason, winner, endTime: Date.now() };
  return { reason, winner, endTime: Date.now() };
}

/**
 * Check if the match should end based on time or score.
 */
export function checkMatchEnd(matchState: KOTHMatchState): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;

  const elapsed = Date.now() - matchState.startTime;

  // Time limit
  if (elapsed >= matchState.settings.matchDurationMs) {
    const winner: 'red' | 'blue' | undefined = getRedScore() > getBlueScore() ? 'red' : getBlueScore() > getRedScore() ? 'blue' : undefined;
    return endKOTHMatch('time_limit', winner);
  }

  // Score limit
  if (hasTeamReachedScoreLimit()) {
    const winner = getRedScore() > getBlueScore() ? 'red' : 'blue';
    return endKOTHMatch('score_limit', winner);
  }

  return false;
}

function hasTeamReachedScoreLimit(): boolean {
  return getRedScore() >= 100 || getBlueScore() >= 100; // default max score
}

/**
 * Get the end state.
 */
export function getEndState(): KOTHMatchEndState {
  return endState;
}

/**
 * Check if the match has ended.
 */
export function isMatchEnded(): boolean {
  return endState.ended;
}

/**
 * Get the winner.
 */
export function getWinner(): 'red' | 'blue' | undefined {
  return endState.winner;
}

/**
 * Get the match end reason.
 */
export function getEndReason(): string {
  return endState.reason;
}

/**
 * Reset end state (for testing).
 */
export function resetEndState(): void {
  endState = { ended: false, reason: '', endTime: 0 };
}
