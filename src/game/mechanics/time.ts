// GAME-MECHANICS-CORE-R007 — Track game elapsed time

import type { GameState } from './state.js';

/**
 * Track the elapsed game time.
 * Returns the current elapsed time in milliseconds.
 */
export function getElapsedTime(state: GameState): number {
  return state.elapsed;
}

/**
 * Get the elapsed time in seconds.
 */
export function getElapsedSeconds(state: GameState): number {
  return state.elapsed / 1000;
}

/**
 * Get the elapsed time as a formatted string (MM:SS).
 */
export function formatElapsedTime(state: GameState): string {
  const totalSeconds = Math.floor(state.elapsed / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
