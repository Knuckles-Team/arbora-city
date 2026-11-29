// GAME-PHYSICS-EXPLOSION-R005 — Destroy objects in blast radius

import type { DestructibleObject } from '../destruction/define.js';
import { isInBlastRadius, DEFAULT_BLAST } from './blast.js';
import { breakObject } from '../destruction/break.js';

/**
 * Destroy all destructible objects within the blast radius.
 *
 * @param objects - Array of destructible objects
 * @param distance - Distance from explosion center
 * @param maxRadius - Blast radius
 * @returns Array of destroyed object IDs
 */
export function destroyInBlast(
  objects: DestructibleObject[],
  distance: number,
  maxRadius: number = DEFAULT_BLAST.maxRadius,
): string[] {
  const destroyed: string[] = [];

  for (const obj of objects) {
    if (isInBlastRadius(distance, maxRadius) && !obj.destroyed) {
      const broken = breakObject(obj, obj.position);
      if (broken.destroyed) {
        obj.destroyed = true;
        destroyed.push(obj.id);
      }
    }
  }

  return destroyed;
}
