// GAME-MODES-KING-OF-HILL-R005 — Score points for holding a hill

import { getKOTHState } from './start.ts';

/**
 * Score points for holding a hill.
 * GAME-MODES-KING-OF-HILL-R005
 */
export function awardHoldPoints(team: 'red' | 'blue', points: number): void {
  const state = getKOTHState();
  if (team === 'red') {
    state.scoreRed += points;
  } else {
    state.scoreBlue += points;
  }
}

/**
 * Get the red team score.
 */
export function getRedScore(): number {
  return getKOTHState().scoreRed;
}

/**
 * Get the blue team score.
 */
export function getBlueScore(): number {
  return getKOTHState().scoreBlue;
}

/**
 * Get the team with the most points.
 */
export function getLeadingTeam(): 'red' | 'blue' | null {
  const state = getKOTHState();
  if (state.scoreRed > state.scoreBlue) return 'red';
  if (state.scoreBlue > state.scoreRed) return 'blue';
  return null;
}

/**
 * Get the score difference.
 */
export function getScoreDifference(): number {
  return Math.abs(getKOTHState().scoreRed - getKOTHState().scoreBlue);
}

/**
 * Check if a team has reached the score limit.
 */
export function hasTeamReachedMax(scoreLimit: number): boolean {
  const state = getKOTHState();
  return state.scoreRed >= scoreLimit || state.scoreBlue >= scoreLimit;
}

/**
 * Get the full score display.
 */
export function getScoreDisplay(): { red: number; blue: number; leadingTeam: string } {
  const leader = getLeadingTeam();
  return {
    red: getKOTHState().scoreRed,
    blue: getKOTHState().scoreBlue,
    leadingTeam: leader ?? 'none',
  };
}
