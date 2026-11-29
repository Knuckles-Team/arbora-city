// GAME-PHYSICS-GRAVITY-R001 — Apply gravitational force to a physics body

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/** Default gravity (downward, in units per second squared). */
export const DEFAULT_GRAVITY: Vector3 = { x: 0, y: -9.81, z: 0 };

/**
 * Apply gravitational force to a physics body.
 * Gravity is applied as acceleration to the body's velocity.
 *
 * @param body - The physics body to apply gravity to
 * @param gravity - Gravity vector (default: DEFAULT_GRAVITY, downward)
 * @param deltaTime - Time step in seconds
 * @returns The body with updated velocity
 */
export function applyGravity(body: PhysicsBody, gravity: Vector3 = DEFAULT_GRAVITY, deltaTime: number = 1 / 60): PhysicsBody {
  if (body.isStatic) return body;

  body.velocity.y += gravity.y * deltaTime;

  return body;
}
