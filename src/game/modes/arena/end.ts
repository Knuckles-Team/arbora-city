// GAME-MODES-ARENA-R006 — End arena match after timer or kill limit

import { type MatchResult } from '../../types/mode';

export interface ArenaMatchConfig {
  timeLimitMs: number;
  killLimit: number;
}

interface ArenaMatchResult {
  winner?: string;
  reason: string;
  endTime: number;
  finalScores?: Record<string, number>;
}

let matchConfig: ArenaMatchConfig | null = null;
let matchStartTime: number = 0;
let result: ArenaMatchResult | null = null;
let matchEnded = false;

/**
 * Configure the match end conditions.
 */
export function configureMatchEnd(config: ArenaMatchConfig): void {
  matchConfig = config;
}

/**
 * Start the match timer.
 */
export function startMatch(): void {
  matchStartTime = Date.now();
  matchEnded = false;
  result = null;
}

/**
 * End the arena match.
 * GAME-MODES-ARENA-R006
 */
export function endArenaMatch(reason: string, winner?: string, scores?: Record<string, number>): MatchResult {
  matchEnded = true;
  result = { winner, reason, endTime: Date.now(), finalScores: scores };
  return { winner, reason, endTime: Date.now(), finalScores: scores };
}

/**
 * Check if the match should end based on time or kill limit.
 */
export function checkMatchEnd(killCounts: Map<string, number>): MatchResult | false {
  if (matchEnded) return { winner: undefined, reason: 'already_ended', endTime: Date.now() };
  if (!matchConfig) return false;

  const elapsed = Date.now() - matchStartTime;

  // Time limit reached
  if (matchConfig.timeLimitMs > 0 && elapsed >= matchConfig.timeLimitMs) {
    return endArenaMatch('time_limit');
  }

  // Kill limit reached
  if (matchConfig.killLimit > 0) {
    for (const [playerId, count] of killCounts) {
      if (count >= matchConfig.killLimit) {
        return endArenaMatch('kill_limit', playerId);
      }
    }
  }

  return false;
}

/**
 * Get the current match end result.
 */
export function getMatchResult(): ArenaMatchResult | null {
  return result;
}

/**
 * Check if the match has ended.
 */
export function isMatchEnded(): boolean {
  return matchEnded;
}

/**
 * Get elapsed time in the match.
 */
export function getElapsedTime(): number {
  if (matchEnded) {
    return result!.endTime - matchStartTime;
  }
  return Date.now() - matchStartTime;
}

/**
 * Reset match end state (for testing).
 */
export function resetMatchEnd(): void {
  matchConfig = null;
  matchStartTime = 0;
  result = null;
  matchEnded = false;
}
