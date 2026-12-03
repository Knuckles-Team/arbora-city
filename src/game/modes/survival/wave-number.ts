// CITY-ONLINE-R007.8 — Wave number management

import { getSurvivalState } from './start';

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
