// GAME-PHYSICS-DESTRUCTION-R003 — Break a destructible object

import type { DestructibleObject } from './define.js';
import { generateDebris } from './debris.js';

/**
 * Check if an object should break based on its health.
 * @param obj - The destructible object
 * @returns true if the object is destroyed and breaks
 */
export function shouldBreak(obj: DestructibleObject): boolean {
  return obj.currentHealth <= 0 && !obj.destroyed && obj.canBreak;
}

/**
 * Break a destructible object, marking it destroyed and generating debris.
 * @param obj - The destructible object to break
 * @param position - World position of the break event
 * @returns The updated object with debris and destroyed flag
 */
export function breakObject(obj: DestructibleObject, position: { x: number; y: number; z: number }): DestructibleObject {
  if (!shouldBreak(obj)) return obj;

  const debris = generateDebris(obj.fragmentCount, position);
  return {
    ...obj,
    destroyed: true,
    debris,
  };
}
