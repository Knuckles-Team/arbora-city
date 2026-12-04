// CITY-COMBAT-R023.2
// CITY-COMBAT-R023.3
// CITY-COMBAT-R024.2

import type { ExplosionState } from '../types.js';

/**
 * Detonate an explosive and apply damage within blast radius.
 * @param explosion - The explosion state
 * @param targets - Potential targets with positions
 * @returns Damage results per target
 */
export function explode(
  explosion: ExplosionState,
  targets: { id: string; position: { x: number; y: number; z: number } }[],
): { id: string; damage: number }[] {
  const results: { id: string; damage: number }[] = [];

  for (const target of targets) {
    const distance = Math.sqrt(
      target.position.x * target.position.x + target.position.y * target.position.y + target.position.z * target.position.z,
    );

    if (distance <= explosion.blastRadius) {
      const falloff = Math.max(0, 1 - (distance / explosion.blastRadius) * explosion.falloffRate);
      const damage = Math.round(explosion.maxDamage * falloff);
      results.push({ id: target.id, damage });
    }
  }

  explosion.active = false;
  return results;
}

/**
 * Calculate damage falloff from an explosion.
 * Linear falloff: damage = maxDamage * (1 - distance / (radius * falloffRate))
 */
export function calculateDamage(
  distance: number,
  maxDamage: number,
  blastRadius: number,
  falloffRate: number,
): number {
  if (distance > blastRadius) return 0;
  const falloff = Math.max(0, 1 - (distance / blastRadius) * falloffRate);
  return Math.round(maxDamage * falloff);
}

/**
 * Check if an explosion is still active (fuse not yet detonated).
 */
export function isActive(explosion: ExplosionState): boolean {
  return explosion.active;
}
