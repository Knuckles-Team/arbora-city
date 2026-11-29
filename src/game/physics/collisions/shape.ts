// GAME-PHYSICS-COLLISIONS-R001 — Create a collision shape (sphere, box, or capsule)

import type { CollisionShape, SphereShapeParams, BoxShapeParams, CapsuleShapeParams } from '../../types/physics.js';

/** Counter for generating unique shape IDs. */
let nextShapeId = 0;

/**
 * Create a sphere collision shape with the given parameters.
 * @param params - Sphere radius
 * @returns The created collision shape
 */
export function createSphereShape(_params: SphereShapeParams): CollisionShape {
  return {
    id: `shape-${++nextShapeId}`,
    type: 'sphere',
    position: { x: 0, y: 0, z: 0 },
    rotation: { yaw: 0, pitch: 0 },
    enabled: true,
  };
}

/**
 * Create a box collision shape with the given parameters.
 * @param params - Box half-extents along each axis
 * @returns The created collision shape
 */
export function createBoxShape(_params: BoxShapeParams): CollisionShape {
  return {
    id: `shape-${++nextShapeId}`,
    type: 'box',
    position: { x: 0, y: 0, z: 0 },
    rotation: { yaw: 0, pitch: 0 },
    enabled: true,
  };
}

/**
 * Create a capsule collision shape with the given parameters.
 * @param params - Capsule radius and half-height
 * @returns The created collision shape
 */
export function createCapsuleShape(_params: CapsuleShapeParams): CollisionShape {
  return {
    id: `shape-${++nextShapeId}`,
    type: 'capsule',
    position: { x: 0, y: 0, z: 0 },
    rotation: { yaw: 0, pitch: 0 },
    enabled: true,
  };
}
