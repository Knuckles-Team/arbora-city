// GAME-PHYSICS-DESTRUCTION-R005 — Replace a destroyed object with debris

import type { DestructibleObject } from './define.js';

/**
 * Replace a destroyed object's definition with its debris fragments.
 * @param obj - The destroyed destructible object
 * @returns Array of debris fragment definitions that replace this object
 */
export function replaceWithDebris(obj: DestructibleObject): Array<{
  id: string;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  size: number;
  mass: number;
}> {
  if (!obj.destroyed) return [];
  return obj.debris;
}
