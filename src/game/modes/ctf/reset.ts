// CITY-ONLINE-R007.5 — Reset all flags to their bases

import { getCTFMatchState } from './start';

/**
 * Reset all flags back to their respective bases.
 * CITY-ONLINE-R007.5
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
