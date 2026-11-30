// GAME-MODES-RACE-R004 — Mark a player as completing a lap

import { advanceCheckpoint } from './checkpoints.ts';

export interface LapCompletion {
  playerId: string;
  lapNumber: number;
  lapTime: number;
  timestamp: number;
}

const lapCompletions: LapCompletion[] = [];

/**
 * Complete a lap.
 * GAME-MODES-RACE-R004
 */
export function completeLap(playerId: string, lapTime: number): LapCompletion {
  const record: LapCompletion = {
    playerId,
    lapNumber: getLapCount(playerId) + 1,
    lapTime,
    timestamp: Date.now(),
  };
  lapCompletions.push(record);
  advanceCheckpoint();
  return record;
}

/**
 * Get a player's lap completion count.
 */
export function getLapCount(playerId: string): number {
  return lapCompletions.filter(c => c.playerId === playerId).length;
}

/**
 * Get all lap completions.
 */
export function getAllCompletions(): LapCompletion[] {
  return lapCompletions;
}

/**
 * Get the last lap completion for a player.
 */
export function getLastLap(playerId: string): LapCompletion | null {
  for (let i = lapCompletions.length - 1; i >= 0; i--) {
    if (lapCompletions[i].playerId === playerId) {
      return lapCompletions[i];
    }
  }
  return null;
}

/**
 * Check if the race is complete for a player.
 */
export function isRaceComplete(playerId: string, lapsRequired: number): boolean {
  return getLapCount(playerId) >= lapsRequired;
}

/**
 * Clear completions (for testing).
 */
export function clearCompletions(): void {
  lapCompletions.length = 0;
}
