// GAME-MODES-CTF-R008 — End CTF match when a team reaches flag limit or timer expires

import { getCTFMatchState } from './start.ts';
import { getFlagScores } from './return.ts';

export interface CTFMatchEndResult {
  winner: 'red' | 'blue' | 'draw';
  reason: 'score-limit' | 'timer';
  redScore: number;
  blueScore: number;
}

/**
 * End the CTF match.
 * GAME-MODES-CTF-R008
 */
export function endCTFMatch(): CTFMatchEndResult {
  const state = getCTFMatchState();
  if (!state) {
    throw new Error('No active CTF match to end');
  }

  state.status = 'ended';
  state.endTime = Date.now();

  const scores = getFlagScores();
  let winner: 'red' | 'blue' | 'draw';
  let reason: 'score-limit' | 'timer';

  if (scores.red > scores.blue) {
    winner = 'red';
    reason = scores.red >= state.scoreLimit ? 'score-limit' : 'timer';
  } else if (scores.blue > scores.red) {
    winner = 'blue';
    reason = scores.blue >= state.scoreLimit ? 'score-limit' : 'timer';
  } else {
    winner = 'draw';
    reason = 'timer';
  }

  return { winner, reason, redScore: scores.red, blueScore: scores.blue };
}

/**
 * Check if the match should end.
 */
export function shouldEndMatch(): boolean {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return false;

  // Check score limit
  if (state.redScore >= state.scoreLimit) return true;
  if (state.blueScore >= state.scoreLimit) return true;

  // Check timer (match duration)
  const elapsed = Date.now() - state.startTime;
  if (elapsed >= state.scoreLimit * 60000) { // default 1 min per score point
    return true;
  }

  return false;
}
