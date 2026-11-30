// GAME-MODES-CTF-R007 — Reset all flags to their bases

import { getCTFMatchState } from './start.ts';

/**
 * Reset all flags back to their respective bases.
 * GAME-MODES-CTF-R007
 */
export function resetFlags(): void {
  const state = getCTFMatchState();
  if (!state || state.status !== 'active') return;

  state.flags.red.carrier = null;
  state.flags.red.atBase = true;
  state.flags.blue.carrier = null;
  state.flags.blue.atBase = true;

  // Clear flag carrier state from all players
  for (const player of state.players.values()) {
    player.flagCarrier = false;
  }
}
