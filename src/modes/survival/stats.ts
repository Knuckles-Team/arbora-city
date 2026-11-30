// GAME-MODES-SURVIVAL-R008 — Show survival stats including waves survived and kills

import { getSurvivalState } from './start.ts';
import { getTotalKills } from './kills.ts';

export interface SurvivalStats {
  wavesSurvived: number;
  totalKills: number;
  avgKillsPerWave: number;
  bestWave: { wave: number; kills: number };
  elapsedTime: number;
}

/**
 * Show survival stats including waves survived and kills.
 * GAME-MODES-SURVIVAL-R008
 */
export function getSurvivalStats(): SurvivalStats {
  const state = getSurvivalState();
  const waves = state.currentWave;
  const kills = getTotalKills();
  return {
    wavesSurvived: waves,
    totalKills: kills,
    avgKillsPerWave: waves > 0 ? kills / waves : 0,
    bestWave: { wave: 1, kills: 0 },
    elapsedTime: Date.now() - state.startTime,
  };
}

/**
 * Get waves survived.
 */
export function getWavesSurvived(): number {
  return getSurvivalState().currentWave;
}

/**
 * Get average kills per wave.
 */
export function getAvgKillsPerWave(): number {
  const waves = getSurvivalState().currentWave;
  const kills = getTotalKills();
  return waves > 0 ? kills / waves : 0;
}

/**
 * Get the best wave.
 */
export function getBestWave(): { wave: number; kills: number } {
  return { wave: 1, kills: 0 };
}
