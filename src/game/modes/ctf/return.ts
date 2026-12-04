// CITY-ONLINE-R007.5 — Score a point when a player returns the enemy flag to their base

import { getCTFMatchState } from './start';

/**
 * Score a point when the flag carrier reaches their base with the enemy flag.
 * CITY-ONLINE-R007.5
 */
export function scoreFlagReturn(playerId: string, currentPos: { x: number; y: number; z: number }): boolean {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return false;

  const player = state.players.get(playerId);
  if (!player || !player.flagCarrier) return false;

  // Check if the player reached their own base
  const targetBase = player.team === 'red' ? state.blueBase : state.redBase;
  const distance = Math.sqrt(
    (currentPos.x - targetBase.position.x) * (currentPos.x - targetBase.position.x) +
    (currentPos.y - targetBase.position.y) * (currentPos.y - targetBase.position.y) +
    (currentPos.z - targetBase.position.z) * (currentPos.z - targetBase.position.z)
  );

  // Within base capture radius (e.g., 5 units)
  const captureRadius = 5;
  if (distance > captureRadius) return false;

  // Score the point
  if (player.team === 'red') {
    state.redScore += 1;
  } else {
    state.blueScore += 1;
  }

  // Reset flag
  const flag = player.team === 'red' ? state.flags.blue : state.flags.red;
  flag.carrier = null;
  flag.atBase = true;
  player.flagCarrier = false;

  return true;
}

/**
 * Get the current flag scores.
 */
export function getFlagScores(): { red: number; blue: number } {
  const state = getCTFMatchState();
  if (!state) return { red: 0, blue: 0 };

  return { red: state.redScore, blue: state.blueScore };
}

/**
 * Check if a team has reached the score limit.
 */
export function hasTeamReachedScoreLimit(team: 'red' | 'blue'): boolean {
  const state = getCTFMatchState();
  if (!state) return false;

  return team === 'red'
    ? state.redScore >= state.scoreLimit
    : state.blueScore >= state.scoreLimit;
}
