// GAME-PHYSICS-COLLISIONS-R004 — Raycast collision detection

import type { Vector3, RaycastResult, CollisionShape } from '../../types/physics.js';

/**
 * Perform a raycast from origin in direction against a set of collision shapes.
 * Returns the closest hit, if any.
 *
 * @param origin - Ray origin point
 * @param direction - Ray direction (assumed normalized)
 * @param maxDistance - Maximum distance to test
 * @param shapes - All collision shapes to test against
 * @returns The closest raycast result
 */
export function raycast(
  origin: Vector3,
  direction: Vector3,
  maxDistance: number,
  shapes: CollisionShape[],
): RaycastResult {
  let closest: RaycastResult = {
    hit: false,
    position: { x: 0, y: 0, z: 0 },
    normal: { x: 0, y: 0, z: 0 },
    distance: Infinity,
    shapeId: '',
  };

  for (const shape of shapes) {
    if (!shape.enabled) continue;

    const dist = raycastSphere(origin, direction, shape.position, 1.0);
    if (dist > 0 && dist < closest.distance && dist <= maxDistance) {
      closest = {
        hit: true,
        position: {
          x: origin.x + direction.x * dist,
          y: origin.y + direction.y * dist,
          z: origin.z + direction.z * dist,
        },
        normal: {
          x: (origin.x + direction.x * dist) - shape.position.x,
          y: (origin.y + direction.y * dist) - shape.position.y,
          z: (origin.z + direction.z * dist) - shape.position.z,
        },
        distance: dist,
        shapeId: shape.id,
      };
    }
  }

  return closest;
}

/**
 * Intersect a ray with a sphere (unit radius centered at sphereCenter).
 * Returns the positive t value, or -1 if no hit.
 */
function raycastSphere(
  origin: Vector3,
  direction: Vector3,
  sphereCenter: Vector3,
  radius: number,
): number {
  const ocX = origin.x - sphereCenter.x;
  const ocY = origin.y - sphereCenter.y;
  const ocZ = origin.z - sphereCenter.z;

  const a = direction.x * direction.x + direction.y * direction.y + direction.z * direction.z;
  const b = 2 * (ocX * direction.x + ocY * direction.y + ocZ * direction.z);
  const c = ocX * ocX + ocY * ocY + ocZ * ocZ - radius * radius;

  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return -1;

  const sqrtD = Math.sqrt(discriminant);
  const t1 = (-b - sqrtD) / (2 * a);
  const t2 = (-b + sqrtD) / (2 * a);

  if (t1 > 0) return t1;
  if (t2 > 0) return t2;
  return -1;
}
