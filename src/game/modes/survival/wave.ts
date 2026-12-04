// CITY-ONLINE-R007.8 — Spawn enemies for a wave

import { type WorldPosition } from '../../types/mode';

import { dcos, dsin } from '../../../engine/arch/detmath'
export interface SurvivalEnemy {
  id: string;
  position: WorldPosition;
  health: number;
  damage: number;
  speed: number;
  waveNumber: number;
}

const currentWaveEnemies: SurvivalEnemy[] = [];

/**
 * Spawn a wave of enemies.
 * CITY-ONLINE-R007.8
 */
export function spawnWave(waveNumber: number, baseCount: number, difficulty: number): SurvivalEnemy[] {
  currentWaveEnemies.length = 0;
  const exponent = waveNumber - 1;
  let scaleFactor = 1;
  for (let i = 0; i < exponent; i++) scaleFactor *= difficulty;
  const count = Math.ceil(baseCount * scaleFactor);

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const distance = 150 + Math.random() * 100;
    currentWaveEnemies.push({
      id: `enemy-w${waveNumber}-${i}`,
      position: { x: dcos(angle) * distance, y: 0, z: dsin(angle) * distance },
      health: 20 + waveNumber * 5,
      damage: 5 + waveNumber * 2,
      speed: 0.5 + waveNumber * 0.1,
      waveNumber,
    });
  }

  return currentWaveEnemies;
}

/**
 * Get all enemies in the current wave.
 */
export function getCurrentWaveEnemies(): SurvivalEnemy[] {
  return currentWaveEnemies;
}

/**
 * Get enemy count.
 */
export function getEnemyCount(): number {
  return currentWaveEnemies.length;
}

/**
 * Remove an enemy (kill).
 */
export function removeEnemy(id: string): boolean {
  const index = currentWaveEnemies.findIndex(e => e.id === id);
  if (index >= 0) {
    currentWaveEnemies.splice(index, 1);
    return true;
  }
  return false;
}

/**
 * Check if the wave is complete (no enemies left).
 */
export function isWaveComplete(): boolean {
  return currentWaveEnemies.length === 0;
}

/**
 * Clear all enemies (for testing).
 */
export function clearEnemies(): void {
  currentWaveEnemies.length = 0;
}
