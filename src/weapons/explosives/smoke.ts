// GAME-WEAPONS-EXPLOSIVES-R007

import type { ExplosionState } from '../types.js';

/**
 * Creates a smoke screen effect from a smoke grenade.
 * @returns Explosion state for smoke effect
 */
export function createSmokeEffect(): ExplosionState {
  return {
    position: { x: 0, y: 0, z: 0 },
    blastRadius: 10,
    maxDamage: 0,
    falloffRate: 0,
    active: true,
    createdAt: Date.now(),
    duration: 15000, // 15 second smoke screen
    effectType: 'smoke',
  };
}

/**
 * Update smoke effect visibility based on time.
 * Smoke thins out over time.
 * @param smoke - The smoke explosion state
 * @returns Current visibility (0-1)
 */
export function getSmokeVisibility(smoke: ExplosionState): number {
  const elapsed = Date.now() - smoke.createdAt;
  if (elapsed >= smoke.duration) return 0;

  // Fade out in last 5 seconds
  const remaining = smoke.duration - elapsed;
  if (remaining < 5000) {
    return remaining / 5000;
  }
  return 1;
}
