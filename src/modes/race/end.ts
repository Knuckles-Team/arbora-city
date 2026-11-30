// GAME-MODES-RACE-R006 — End the race when all players finish or timer expires

import { MatchResult } from '../../types/mode.js.ts';
import { getRaceState } from './start.ts';

export interface RaceEndState {
  ended: boolean;
  reason: string;
  winner?: string;
  endTime: number;
  allResults: Array<{ playerId: string; position: number }>;
}

let endState: RaceEndState = { ended: false, reason: '', endTime: 0, allResults: [] };

/**
 * End the race.
 * GAME-MODES-RACE-R006
 */
export function endRace(reason: string, winner?: string, results?: Array<{ playerId: string; position: number }>): MatchResult {
  endState = { ended: true, reason, winner, endTime: Date.now(), allResults: results ?? [] };
  return { winner, reason, endTime: Date.now() };
}

/**
 * Check if the race should end.
 */
export function checkEndCondition(maxTimeMs: number, playerCount: number, finishedCount: number): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;

  // Time limit
  if (maxTimeMs > 0 && getRaceState().startTime > 0 && (Date.now() - getRaceState().startTime) >= maxTimeMs) {
    return endRace('time_limit', getLeader());
  }

  // All players finished
  if (finishedCount >= playerCount) {
    return endRace('all_finished', getLeader());
  }

  return false;
}

function getLeader(): string | undefined {
  // Simplified: would aggregate from race state
  return undefined;
}

/**
 * Get the end state.
 */
export function getEndState(): RaceEndState {
  return endState;
}

/**
 * Check if the race has ended.
 */
export function isMatchEnded(): boolean {
  return endState.ended;
}

/**
 * Get the winner.
 */
export function getWinner(): string | undefined {
  return endState.winner;
}

/**
 * Get results.
 */
export function getResults(): Array<{ playerId: string; position: number }> {
  return endState.allResults;
}

/**
 * Reset end state (for testing).
 */
export function resetEndState(): void {
  endState = { ended: false, reason: '', endTime: 0, allResults: [] };
}
