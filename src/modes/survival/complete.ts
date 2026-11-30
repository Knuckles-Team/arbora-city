// GAME-MODES-SURVIVAL-R005 — Mark a wave as complete when all enemies are eliminated

import { getSurvivalState } from './start.ts';
import { incrementWave } from './wave-number.ts';

export interface WaveCompleteState {
  completed: boolean;
  waveNumber: number;
  completionTime: number;
  enemyCount: number;
  playerSurvivors: number;
}

let state: WaveCompleteState = { completed: false, waveNumber: 0, completionTime: 0, enemyCount: 0, playerSurvivors: 0 };

/**
 * Complete a wave.
 * GAME-MODES-SURVIVAL-R005
 */
export function completeWave(enemyCount: number, playerSurvivors: number): WaveCompleteState {
  state = {
    completed: true,
    waveNumber: getSurvivalState().currentWave,
    completionTime: Date.now(),
    enemyCount,
    playerSurvivors,
  };

  incrementWave();
  return state;
}

/**
 * Get the current wave completion state.
 */
export function getWaveCompleteState(): WaveCompleteState {
  return state;
}

/**
 * Check if the current wave is complete.
 */
export function isWaveCompleted(): boolean {
  return state.completed;
}

/**
 * Get the completed wave number.
 */
export function getCompletedWave(): number {
  return state.waveNumber;
}

/**
 * Reset wave completion state.
 */
export function resetWaveComplete(): void {
  state = { completed: false, waveNumber: 0, completionTime: 0, enemyCount: 0, playerSurvivors: 0 };
}
