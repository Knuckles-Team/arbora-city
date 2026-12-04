// CITY-COMBAT-R023.3

import type { ExplosionState } from '../types.js';

/**
 * Calculate blast damage based on distance.
 * Linear falloff model: damage decreases proportionally with distance.
 * @param distance - Distance from explosion center
 * @param maxDamage - Maximum damage at explosion center
 * @param blastRadius - Maximum blast radius
 * @param falloffRate - Damage falloff rate (1.0 = linear, higher = faster falloff)
 * @returns Damage at the given distance
 */
export function calculateDamage(
  distance: number,
  maxDamage: number,
  blastRadius: number,
  falloffRate: number,
): number {
  if (distance <= 0) return maxDamage;
  if (distance > blastRadius) return 0;
  const falloff = Math.max(0, 1 - (distance / blastRadius) * falloffRate);
  return Math.round(maxDamage * falloff);
}

/**
 * Get damage for all entities within blast radius.
 */
export function getDamageForEntities(
  explosion: ExplosionState,
  entities: { id: string; position: { x: number; y: number; z: number } }[],
): { id: string; damage: number }[] {
  return entities
    .filter((e) => {
      const dist = Math.sqrt(e.position.x * e.position.x + e.position.y * e.position.y + e.position.z * e.position.z);
      return dist <= explosion.blastRadius;
    })
    .map((e) => {
      const dist = Math.sqrt(e.position.x * e.position.x + e.position.y * e.position.y + e.position.z * e.position.z);
      return {
        id: e.id,
        damage: calculateDamage(dist, explosion.maxDamage, explosion.blastRadius, explosion.falloffRate),
      };
    });
}
