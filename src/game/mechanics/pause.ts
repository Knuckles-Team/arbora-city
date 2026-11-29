// GAME-MECHANICS-CORE-R003 — Pause the game loop and all timers

import type { GameState } from './state.js';

/**
 * Pause the game state and all timers.
 * The game loop and all in-game timers are suspended.
 */
export function pauseGame(state: GameState): GameState {
  if (state.phase !== 'running') {
    return state;
  }
  return { ...state, phase: 'paused' };
}
