// GAME-MODES-TDM-R007 — End TDM match when score limit reached or timer expires

import { getTDMMatchState } from './start.ts';
import { buildTeamScoreboard, hasTeamReachedScoreLimit } from './scores.ts';
import { getTeamKills } from './kills.ts';

export interface TDMMatchEndResult {
  winner: 'red' | 'blue' | 'draw';
  reason: 'score-limit' | 'timer';
  redScore: number;
  blueScore: number;
  finalScoreboard: ReturnType<typeof buildTeamScoreboard>;
}

/**
 * End the TDM match.
 * GAME-MODES-TDM-R007
 */
export function endTDMMatch(): TDMMatchEndResult {
  const state = getTDMMatchState();
  if (!state) {
    throw new Error('No active TDM match to end');
  }

  state.status = 'ended';
  const endTime = Date.now();
  state.endTime = endTime;

  const redScore = getTeamKills('red');
  const blueScore = getTeamKills('blue');

  let winner: 'red' | 'blue' | 'draw';
  let reason: 'score-limit' | 'timer';

  if (redScore > blueScore) {
    winner = 'red';
    reason = redScore >= state.settings.scoreLimit ? 'score-limit' : 'timer';
  } else if (blueScore > redScore) {
    winner = 'blue';
    reason = blueScore >= state.settings.scoreLimit ? 'score-limit' : 'timer';
  } else {
    winner = 'draw';
    reason = 'timer';
  }

  const finalScoreboard = buildTeamScoreboard();

  return {
    winner,
    reason,
    redScore,
    blueScore,
    finalScoreboard,
  };
}

/**
 * Check if the match should end.
 */
export function shouldEndMatch(): boolean {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return false;

  // Check score limit
  if (hasTeamReachedScoreLimit('red')) return true;
  if (hasTeamReachedScoreLimit('blue')) return true;

  // Check timer
  const elapsed = Date.now() - state.startTime;
  return elapsed >= state.settings.matchDurationMs;
}

/**
 * Determine the reason a match should end.
 */
export function getEndReason(): 'score-limit' | 'timer' | 'none' {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return 'none';

  if (hasTeamReachedScoreLimit('red') || hasTeamReachedScoreLimit('blue')) {
    return 'score-limit';
  }
  const elapsed = Date.now() - state.startTime;
  if (elapsed >= state.settings.matchDurationMs) {
    return 'timer';
  }
  return 'none';
}
