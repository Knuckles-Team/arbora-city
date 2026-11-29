// GAME-PHYSICS-COLLISIONS-R007 — Query overlapping shapes

import type { Vector3, OverlapResult, CollisionShape } from '../../types/physics.js';

/**
 * Query all shapes that overlap with a given sphere query volume.
 *
 * @param queryCenter - Center of the query sphere
 * @param queryRadius - Radius of the query sphere
 * @param shapes - All collision shapes to check
 * @returns Array of overlapping shape results
 */
export function queryOverlaps(
  queryCenter: Vector3,
  queryRadius: number,
  shapes: CollisionShape[],
): OverlapResult[] {
  const results: OverlapResult[] = [];

  for (const shape of shapes) {
    if (!shape.enabled) continue;

    const dx = shape.position.x - queryCenter.x;
    const dy = shape.position.y - queryCenter.y;
    const dz = shape.position.z - queryCenter.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance < queryRadius + 1.0) {
      results.push({
        shapeId: shape.id,
        overlap: queryRadius + 1.0 - distance,
        center: shape.position,
      });
    }
  }

  return results;
}
