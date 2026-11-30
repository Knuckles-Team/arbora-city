// GAME-MODES-SURVIVAL-R007 — End the survival run when all players are eliminated

import { MatchResult } from '../../types/mode.js.ts';
import { getSurvivalState } from './start.ts';
import { getEliminatedCount } from './eliminate.ts';

export interface SurvivalEndState {
  ended: boolean;
  reason: string;
  wavesSurvived: number;
  totalKills: number;
  endTime: number;
}

let endState: SurvivalEndState = { ended: false, reason: '', wavesSurvived: 0, totalKills: 0, endTime: 0 };

/**
 * End the survival run when all players are eliminated.
 * GAME-MODES-SURVIVAL-R007
 */
export function endSurvivalRun(reason: string, totalKills: number): MatchResult {
  const state = getSurvivalState();
  endState = {
    ended: true,
    reason,
    wavesSurvived: state.currentWave - 1,
    totalKills,
    endTime: Date.now(),
  };
  return { reason, endTime: Date.now() };
}

/**
 * Check if the match should end.
 */
export function checkEndCondition(totalPlayers: number): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;
  const eliminated = getEliminatedCount(totalPlayers);
  if (eliminated >= totalPlayers) {
    return endSurvivalRun('all_eliminated', 0);
  }
  return false;
}

/**
 * Get the end state.
 */
export function getEndState(): SurvivalEndState {
  return endState;
}

/**
 * Check if the match has ended.
 */
export function isMatchEnded(): boolean {
  return endState.ended;
}

/**
 * Get the end reason.
 */
export function getEndReason(): string {
  return endState.reason;
}

/**
 * Get waves survived.
 */
export function getWavesSurvived(): number {
  return endState.wavesSurvived;
}

/**
 * Reset end state (for testing).
 */
export function resetEndState(): void {
  endState = { ended: false, reason: '', wavesSurvived: 0, totalKills: 0, endTime: 0 };
}
