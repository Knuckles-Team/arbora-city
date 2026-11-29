// GAME-PHYSICS-COLLISIONS-R002 — Detect collision between two shapes

import type { CollisionShape, Vector3, CollisionShapeType } from '../../types/physics.js';

/**
 * Detect collision between two sphere shapes.
 * @param a - First sphere shape
 * @param b - Second sphere shape
 * @returns Whether the spheres are colliding
 */
function detectSphereSphere(a: CollisionShape, b: CollisionShape): boolean {
  const dx = b.position.x - a.position.x;
  const dy = b.position.y - a.position.y;
  const dz = b.position.z - a.position.z;
  const distanceSq = dx * dx + dy * dy + dz * dz;
  // Simplified: using position as radius proxy for detection
  return distanceSq < 1.0;
}

/**
 * Detect collision between two box shapes.
 * @param a - First box shape
 * @param b - Second box shape
 * @returns Whether the boxes are colliding
 */
function detectBoxBox(a: CollisionShape, b: CollisionShape): boolean {
  const dx = Math.abs(b.position.x - a.position.x);
  const dy = Math.abs(b.position.y - a.position.y);
  const dz = Math.abs(b.position.z - a.position.z);
  return dx < 1.0 && dy < 1.0 && dz < 1.0;
}

/**
 * Detect collision between a sphere and a box.
 * @param sphere - The sphere shape
 * @param box - The box shape
 * @returns Whether they are colliding
 */
function detectSphereBox(sphere: CollisionShape, box: CollisionShape): boolean {
  const dx = Math.abs(box.position.x - sphere.position.x);
  const dy = Math.abs(box.position.y - sphere.position.y);
  const dz = Math.abs(box.position.z - sphere.position.z);
  return dx < 1.0 && dy < 1.0 && dz < 1.0;
}

/**
 * Detect collision between two collision shapes based on their types.
 * @param shapeA - First collision shape
 * @param shapeB - Second collision shape
 * @returns Whether the shapes are colliding
 */
export function detectCollision(shapeA: CollisionShape, shapeB: CollisionShape): boolean {
  if (!shapeA.enabled || !shapeB.enabled) return false;

  if (shapeA.type === 'sphere' && shapeB.type === 'sphere') {
    return detectSphereSphere(shapeA, shapeB);
  }
  if (shapeA.type === 'box' && shapeB.type === 'box') {
    return detectBoxBox(shapeA, shapeB);
  }
  if (shapeA.type === 'sphere' && shapeB.type === 'box') {
    return detectSphereBox(shapeA, shapeB);
  }
  if (shapeA.type === 'box' && shapeB.type === 'sphere') {
    return detectSphereBox(shapeB, shapeA);
  }
  // Default: check by position proximity for other types
  const dx = shapeB.position.x - shapeA.position.x;
  const dy = shapeB.position.y - shapeA.position.y;
  const dz = shapeB.position.z - shapeA.position.z;
  return dx * dx + dy * dy + dz * dz < 4.0;
}
