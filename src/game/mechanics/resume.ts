// GAME-MECHANICS-CORE-R004 — Resume the game loop from a paused state

import type { GameState } from './state.js';

/**
 * Resume the game from a paused state.
 * Resumes the game loop and all timers.
 */
export function resumeGame(state: GameState): GameState {
  if (state.phase !== 'paused') {
    return state;
  }
  return { ...state, phase: 'running' };
}
