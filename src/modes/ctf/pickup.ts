// GAME-MODES-CTF-R003 — Allow a player to pick up an enemy flag

import { getCTFMatchState } from './start.ts';

/**
 * A player picks up the enemy flag.
 * GAME-MODES-CTF-R003
 */
export function pickupFlag(playerId: string, enemyTeam: 'red' | 'blue'): boolean {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return false;

  // Player must be on the opposing team
  const player = state.players.get(playerId);
  if (!player || player.team === enemyTeam || !player.alive) return false;

  // Flag must be on its base and not carried
  const flag = enemyTeam === 'red' ? state.flags.red : state.flags.blue;
  if (!flag.atBase || flag.carrier !== null) return false;

  // Assign carrier
  flag.carrier = playerId;
  flag.atBase = false;
  player.flagCarrier = true;

  return true;
}

/**
 * Check if a player is currently carrying a flag.
 */
export function isPlayerCarryingFlag(playerId: string): boolean {
  const state = getCTFMatchState();
  if (!state) return false;

  return state.players.get(playerId)?.flagCarrier ?? false;
}

/**
 * Get which team's flag is being carried and by whom.
 */
export function getFlagCarrier(): { team: 'red' | 'blue'; playerId: string } | null {
  const state = getCTFMatchState();
  if (!state) return null;

  if (state.flags.red.carrier) {
    return { team: 'red', playerId: state.flags.red.carrier };
  }
  if (state.flags.blue.carrier) {
    return { team: 'blue', playerId: state.flags.blue.carrier };
  }
  return null;
}
