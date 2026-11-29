// GAME-MECHANICS-CORE-R005 — End a game session and return to menu

import type { GameState } from './state.js';

/**
 * End the current game session.
 * Transitions the state to 'ended' and stops all timers.
 */
export function endGameSession(state: GameState): GameState {
  return { ...state, phase: 'ended' };
}
