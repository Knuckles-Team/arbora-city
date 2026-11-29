// GAME-PHYSICS-GRAVITY-R007 — Simulate weight (effective gravitational force)

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Calculate the effective weight of a body under a gravity field.
 *
 * @param body - The physics body
 * @param gravity - Gravity vector
 * @returns The weight as a force magnitude
 */
export function simulateWeight(body: PhysicsBody, gravity: Vector3): number {
  return body.mass * Math.sqrt(
    gravity.x * gravity.x + gravity.y * gravity.y + gravity.z * gravity.z,
  );
}
