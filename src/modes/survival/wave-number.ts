// GAME-MODES-SURVIVAL-R002 — Wave number management

import { getSurvivalState } from './start.ts';

/**
 * Get the current wave number from state.
 */
export function getWaveNumber(): number {
  return getSurvivalState().currentWave;
}

/**
 * Increment the wave counter.
 */
export function incrementWave(): void {
  getSurvivalState().currentWave++;
}
