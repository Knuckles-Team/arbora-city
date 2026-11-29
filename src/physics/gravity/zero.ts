// GAME-PHYSICS-GRAVITY-R006 — Zero gravity for a body or area

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/** Gravity vector with no gravity. */
export const ZERO_GRAVITY: Vector3 = { x: 0, y: 0, z: 0 };

/**
 * Set gravity to zero for a body (temporarily during a tick).
 * Useful for zero-G environments.
 *
 * @param body - The physics body to zero-gravity
 * @returns The body (unchanged, but gravity is effectively zero)
 */
export function zeroGravity(body: PhysicsBody): PhysicsBody {
  if (body.isStatic) return body;

  // Zero gravity means we do nothing — velocity is not modified by gravity.
  // This is a no-op at the integration step; caller should use ZERO_GRAVITY vector.
  return body;
}
