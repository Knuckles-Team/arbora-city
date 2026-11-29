// GAME-PHYSICS-DESTRUCTION-R002 — Apply damage to a destructible object

import type { DestructibleObject } from './define.js';

/**
 * Apply damage to a destructible object.
 * @param obj - The destructible object to damage
 * @param amount - Amount of damage to apply
 * @returns The updated object with new health
 */
export function applyDamage(obj: DestructibleObject, amount: number): DestructibleObject {
  if (obj.destroyed) return obj;
  if (amount <= 0) return obj;

  const newHealth = Math.max(0, obj.currentHealth - amount);
  return {
    ...obj,
    currentHealth: newHealth,
  };
}

/**
 * Calculate damage falloff based on distance from impact.
 * @param damageAtCenter - Damage at the center of impact
 * @param distance - Distance from impact center
 * @param maxDistance - Maximum distance for damage
 * @returns The reduced damage value
 */
export function falloffDamage(damageAtCenter: number, distance: number, maxDistance: number): number {
  if (maxDistance <= 0) return 0;
  const ratio = Math.min(distance / maxDistance, 1);
  return damageAtCenter * (1 - ratio);
}

/**
 * Check if a destructible object is critically damaged.
 * @param obj - The destructible object
 * @returns true if health is at or below 25%
 */
export function isCritical(obj: DestructibleObject): boolean {
  if (obj.destroyed || obj.maxHealth === 0) return false;
  return obj.currentHealth <= obj.maxHealth * 0.25;
}
