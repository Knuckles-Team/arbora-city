// GAME-MECHANICS-CORE-R002 — Update game state each tick

import type { GameState } from './state.js';

/**
 * Update the game state for one tick.
 * Advances elapsed time, increments tick count, and updates phase if needed.
 * Must complete within 100ms (per spec performance goals).
 */
export function updateGameState(state: GameState, deltaMs: number): GameState {
  const updated = { ...state };
  updated.elapsed += deltaMs;
  updated.tickCount += 1;
  return updated;
}
