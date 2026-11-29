// GAME-GAMEMODE-TIMER-R004 — End match on timer

import { type MatchResult } from '../../types/mode';

export interface TimerEndState {
  ended: boolean;
  reason: string;
  endTime: number;
}

let endState: TimerEndState = { ended: false, reason: '', endTime: 0 };

/**
 * End match on timer.
 * GAME-GAMEMODE-TIMER-R004
 */
export function endMatchOnTimer(): MatchResult {
  endState = { ended: true, reason: 'timer_expired', endTime: Date.now() };
  return { reason: 'timer_expired', endTime: Date.now() };
}

/**
 * Check if the match should end based on timer.
 */
export function checkTimerEnd(elapsedMs: number, matchDurationMs: number): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;
  if (elapsedMs >= matchDurationMs) {
    return endMatchOnTimer();
  }
  return false;
}

/**
 * Get the end state.
 */
export function getEndState(): TimerEndState {
  return endState;
}

/**
 * Check if the match has ended.
 */
export function isMatchEnded(): boolean {
  return endState.ended;
}

/**
 * Reset end state (for testing).
 */
export function resetEndState(): void {
  endState = { ended: false, reason: '', endTime: 0 };
}
