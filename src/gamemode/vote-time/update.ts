// GAME-GAMEMODE-VOTE-TIME-R003 — Update the match time limit on vote

import { getTimeVoteState } from './initiate.ts';

export interface TimeUpdateResult {
  applied: boolean;
  additionalMinutes: number;
  newTotalTime: number;
}

/**
 * Update time limit.
 * GAME-GAMEMODE-VOTE-TIME-R003
 */
export function updateTimeLimit(currentTimeMs: number): TimeUpdateResult {
  const s = getTimeVoteState();
  if (!s) {
    return { applied: false, additionalMinutes: 0, newTotalTime: currentTimeMs };
  }

  const leadingOption = s.options.reduce((best, current) => current.votes > best.votes ? current : best);
  if (!leadingOption) {
    return { applied: false, additionalMinutes: 0, newTotalTime: currentTimeMs };
  }

  const additionalMs = leadingOption.minutes * 60 * 1000;
  return {
    applied: true,
    additionalMinutes: leadingOption.minutes,
    newTotalTime: currentTimeMs + additionalMs,
  };
}

/**
 * Get the time extension.
 */
export function getTimeExtension(): number | null {
  const s = getTimeVoteState();
  if (!s) return null;

  const leadingOption = s.options.reduce((best, current) => current.votes > best.votes ? current : best);
  return leadingOption?.minutes ?? 0;
}
