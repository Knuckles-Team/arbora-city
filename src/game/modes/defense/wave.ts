// CITY-ONLINE-R007.8 — Spawn an enemy wave attacking the base

import { type WorldPosition } from '../../types/mode';
import { getDefenseState } from './start';

import { dcos, dsin } from '../../../engine/arch/detmath'
export interface EnemySpawn {
  id: string;
  position: WorldPosition;
  direction: { x: number; z: number };
  target: 'base';
}

export interface EnemyWave {
  waveNumber: number;
  enemies: EnemySpawn[];
  started: boolean;
}

const waves: Map<number, EnemyWave> = new Map();
let lastSpawnedWave = 0;

/**
 * Spawn an enemy wave attacking the base.
 * CITY-ONLINE-R007.8
 */
export function spawnWave(waveNumber: number, enemyCount: number): EnemyWave {
  const enemies: EnemySpawn[] = [];
  for (let i = 0; i < enemyCount; i++) {
    const angle = (Math.PI * 2 * i) / enemyCount;
    const distance = 200 + Math.random() * 100;
    enemies.push({
      id: `enemy-w${waveNumber}-e${i}`,
      position: { x: dcos(angle) * distance, y: 0, z: dsin(angle) * distance },
      direction: { x: -dcos(angle), z: -dsin(angle) },
      target: 'base',
    });
  }

  const wave: EnemyWave = {
    waveNumber,
    enemies,
    started: false,
  };

  waves.set(waveNumber, wave);
  lastSpawnedWave = waveNumber;
  return wave;
}

/**
 * Get all spawned waves.
 */
export function getSpawnedWaves(): EnemyWave[] {
  return Array.from(waves.values());
}

/**
 * Get a specific wave.
 */
export function getWave(waveNumber: number): EnemyWave | undefined {
  return waves.get(waveNumber);
}

/**
 * Mark a wave as started (active).
 */
export function startWave(waveNumber: number): void {
  const wave = waves.get(waveNumber);
  if (wave) {
    wave.started = true;
  }
}

/**
 * Get the next wave number to spawn.
 */
export function getNextWaveNumber(): number {
  return lastSpawnedWave + 1;
}

/**
 * Get current active wave.
 */
export function getCurrentWave(): number {
  return getDefenseState().currentWave;
}

/**
 * Advance to the next wave.
 */
export function advanceWave(): number {
  const nextWave = getCurrentWave() + 1;
  getDefenseState().currentWave = nextWave;
  return nextWave;
}

/**
 * Clear all wave data (for testing).
 */
export function clearWaves(): void {
  waves.clear();
  lastSpawnedWave = 0;
}
