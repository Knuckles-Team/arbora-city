// GAME-MODES-SURVIVAL-R003 — Increase difficulty each wave

import { getSurvivalState } from './start.ts';

export interface DifficultyState {
  currentDifficulty: number;
  baseDifficulty: number;
  scale: number;
}

let difficultyState: DifficultyState = { currentDifficulty: 1, baseDifficulty: 1, scale: 1.5 };

/**
 * Increase wave difficulty.
 * GAME-MODES-SURVIVAL-R003
 */
export function increaseDifficulty(): number {
  difficultyState.currentDifficulty = Math.pow(difficultyState.scale, getSurvivalState().currentWave - 1);
  return difficultyState.currentDifficulty;
}

/**
 * Get the current difficulty multiplier.
 */
export function getDifficulty(): number {
  return difficultyState.currentDifficulty;
}

/**
 * Set the difficulty scale.
 */
export function setDifficultyScale(scale: number): void {
  difficultyState.scale = scale;
  difficultyState.baseDifficulty = scale;
}

/**
 * Get the base difficulty.
 */
export function getBaseDifficulty(): number {
  return difficultyState.baseDifficulty;
}

/**
 * Reset difficulty to initial.
 */
export function resetDifficulty(): void {
  difficultyState = { currentDifficulty: 1, baseDifficulty: 1, scale: 1.5 };
}
