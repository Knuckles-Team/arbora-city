// CITY-ONLINE-R007.8 — Increase difficulty each wave

import { getSurvivalState } from './start';

export interface DifficultyState {
  currentDifficulty: number;
  baseDifficulty: number;
  scale: number;
}

let difficultyState: DifficultyState = { currentDifficulty: 1, baseDifficulty: 1, scale: 1.5 };

/**
 * Increase wave difficulty.
 * CITY-ONLINE-R007.8
 */
export function increaseDifficulty(): number {
  const exponent = getSurvivalState().currentWave - 1;
  let difficulty = 1;
  for (let i = 0; i < exponent; i++) difficulty *= difficultyState.scale;
  difficultyState.currentDifficulty = difficulty;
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
