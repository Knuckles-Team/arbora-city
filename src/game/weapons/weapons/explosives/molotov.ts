// CITY-COMBAT-R023.7

import type { ExplosionState } from '../types.js';

/**
 * Creates a fire area effect from a molotov cocktail.
 * @returns Explosion state for fire effect
 */
export function createMolotovEffect(): ExplosionState {
  return {
    position: { x: 0, y: 0, z: 0 },
    blastRadius: 4,
    maxDamage: 15,
    falloffRate: 0.03,
    active: true,
    createdAt: Date.now(),
    duration: 10000, // 10 second fire area
    effectType: 'fire',
  };
}

/**
 * Calculate fire damage over time for entities in the area.
 * @param explosion - The fire explosion state
 * @param position - Target position
 * @returns Damage per tick (ms)
 */
export function getFireDamageAt(
  explosion: ExplosionState,
  position: { x: number; y: number; z: number },
): number {
  const distance = Math.sqrt(
    position.x * position.x + position.y * position.y + position.z * position.z,
  );

  if (distance > explosion.blastRadius) return 0;

  const falloff = Math.max(0, 1 - (distance / explosion.blastRadius) * explosion.falloffRate);
  // Fire ticks every 500ms
  const elapsed = Date.now() - explosion.createdAt;
  const ticks = Math.floor(elapsed / 500);
  const remainingTicks = Math.max(0, Math.floor(explosion.duration / 500) - ticks);

  return Math.round(explosion.maxDamage * falloff * 0.2 * remainingTicks);
}

/**
 * Check if fire area is still active.
 */
export function isFireActive(fire: ExplosionState): boolean {
  return fire.active && (Date.now() - fire.createdAt) < fire.duration;
}
