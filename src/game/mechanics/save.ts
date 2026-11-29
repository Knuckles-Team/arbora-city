// GAME-MECHANICS-CORE-R008 — Save game state (serializable)

import type { GameState } from './state.js';

/**
 * Save the current game state to a serializable representation.
 * This function returns a JSON-compatible object that can be
 * stored in localStorage, IndexedDB, or sent over the network.
 */
export function saveGameState(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

/**
 * Load a game state from a saved JSON string.
 * Returns a fresh GameState object or undefined if the string is invalid.
 */
export function loadGameState(json: string): GameState | undefined {
  try {
    const parsed = JSON.parse(json) as Partial<GameState>;
    return {
      phase: parsed.phase ?? 'menu',
      elapsed: parsed.elapsed ?? 0,
      tickCount: parsed.tickCount ?? 0,
      sessionId: parsed.sessionId ?? '',
    };
  } catch {
    return undefined;
  }
}
