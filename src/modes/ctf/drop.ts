// GAME-MODES-CTF-R005 — Drop a flag when the carrier is eliminated

import { getCTFMatchState } from './start.ts';

/**
 * Drop the flag when the carrier is eliminated (dies).
 * GAME-MODES-CTF-R005
 */
export function dropFlagOnElimination(playerId: string): void {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return;

  const player = state.players.get(playerId);
  if (!player || !player.flagCarrier) return;

  // Place flag back at original base
  const flag = player.team === 'red' ? state.flags.blue : state.flags.red;
  flag.carrier = null;
  flag.atBase = true;
  player.flagCarrier = false;
}

/**
 * Drop flag at a specific position (for custom drop logic).
 */
export function dropFlagAtPosition(playerId: string, position: { x: number; y: number; z: number }): void {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return;

  const player = state.players.get(playerId);
  if (!player || !player.flagCarrier) return;

  // Drop at position (flag stays at world position until retrieved)
  const flag = player.team === 'red' ? state.flags.blue : state.flags.red;
  flag.carrier = null;
  flag.atBase = false;

  // Update base position to current drop location
  if (player.team === 'red') {
    state.blueBase.position = position;
  } else {
    state.redBase.position = position;
  }

  player.flagCarrier = false;
}
