// GAME-MECHANICS-CORE-R006 — Reset a game session to initial state

import type { GameState } from './state.js';
import { getInitialState } from './state.js';

/**
 * Reset a game session to its initial state.
 * Clears all accumulated state and returns to the menu phase.
 */
export function resetGameState(_state: GameState): GameState {
  return getInitialState();
}
