// GAME-MODES-DEFENSE-R006 — End defense when the base is destroyed or timer expires

import { MatchResult } from '../../types/mode.js.ts';
import { isBaseDestroyed } from './health.ts';

export interface DefenseEndState {
  ended: boolean;
  reason: string;
  wavesSurvived: number;
  endTime: number;
}

let endState: DefenseEndState = { ended: false, reason: '', wavesSurvived: 0, endTime: 0 };

/**
 * End defense mode.
 * GAME-MODES-DEFENSE-R006
 */
export function endDefenseMatch(reason: string, wavesSurvived: number): MatchResult {
  endState = { ended: true, reason, wavesSurvived, endTime: Date.now() };
  return { winner: undefined, reason, endTime: Date.now() };
}

/**
 * Check if defense should end (base destroyed or time limit).
 */
export function checkEndCondition(currentWave: number, timeLimitMs: number): MatchResult | false {
  if (endState.ended) return endState as unknown as MatchResult;

  if (isBaseDestroyed()) {
    return endDefenseMatch('base_destroyed', currentWave - 1);
  }

  if (timeLimitMs > 0 && (Date.now() - getStartTime()) >= timeLimitMs) {
    return endDefenseMatch('time_limit', currentWave);
  }

  return false;
}

function getStartTime(): number {
  return 0; // Would be passed from match state in production
}

/**
 * Get the end state.
 */
export function getEndState(): DefenseEndState {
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
  endState = { ended: false, reason: '', wavesSurvived: 0, endTime: 0 };
}
