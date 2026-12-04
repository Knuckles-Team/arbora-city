// CITY-WATER-R008.2 — Simulate water waves

import type { Vector3 } from '../../types/physics.js';

import { dsin } from '../../../engine/arch/detmath'
/**
 * Calculate wave displacement at a position and time.
 * Uses a sum of sine waves for natural-looking water.
 *
 * @param position - World position
 * @param time - Simulation time
 * @param waveHeight - Wave height multiplier
 * @param waveFrequency - Frequency multiplier
 * @returns Wave height at this position
 */
export function simulateWave(
  position: Vector3,
  time: number,
  waveHeight: number = 1.0,
  waveFrequency: number = 1.0,
): number {
  const wave1 = dsin((position.x * 0.5 * waveFrequency + time) % (Math.PI * 2)) * 0.5;
  const wave2 = dsin((position.z * 0.3 * waveFrequency + time * 1.3) % (Math.PI * 2)) * 0.3;
  const wave3 = dsin(((position.x + position.z) * 0.2 * waveFrequency + time * 0.7) % (Math.PI * 2)) * 0.2;

  return (wave1 + wave2 + wave3) * waveHeight;
}
