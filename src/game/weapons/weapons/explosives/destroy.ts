// GAME-WEAPONS-EXPLOSIVES-R006

import type { ExplosionState } from '../types.js';

/** Destructible object state */
export interface DestructibleObject {
  id: string;
  health: number;
  maxHealth: number;
  isDestructible: boolean;
  position: { x: number; y: number; z: number };
  destroyed: boolean;
}

/**
 * Destroys destructible objects within blast radius.
 * @param explosion - The explosion state
 * @param objects - Array of destructible objects
 * @returns Objects that were destroyed
 */
export function destroyDestructibles(
  explosion: ExplosionState,
  objects: DestructibleObject[],
): DestructibleObject[] {
  const destroyed: DestructibleObject[] = [];

  for (const obj of objects) {
    if (obj.destroyed || !obj.isDestructible) continue;

    const distance = Math.sqrt(
      obj.position.x ** 2 + obj.position.y ** 2 + obj.position.z ** 2,
    );

    if (distance <= explosion.blastRadius) {
      const falloff = Math.max(0, 1 - (distance / explosion.blastRadius) * explosion.falloffRate);
      const damage = explosion.maxDamage * falloff;
      obj.health -= damage;

      if (obj.health <= 0) {
        obj.health = 0;
        obj.destroyed = true;
        destroyed.push(obj);
      }
    }
  }

  return destroyed;
}

/**
 * Check if an object is within blast radius.
 */
export function isInBlastRadius(
  position: { x: number; y: number; z: number },
  explosion: ExplosionState,
): boolean {
  const distance = Math.sqrt(
    position.x ** 2 + position.y ** 2 + position.z ** 2,
  );
  return distance <= explosion.blastRadius;
}
