// GAME-PHYSICS-GRAVITY-R008 — Apply an external force to a physics body

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Apply an external force to a physics body (force = mass * acceleration).
 *
 * @param body - The physics body to apply force to
 * @param force - Force vector to apply
 * @returns The body with updated acceleration
 */
export function applyForce(body: PhysicsBody, force: Vector3): PhysicsBody {
  if (body.isStatic) return body;

  body.acceleration.x = force.x / body.mass;
  body.acceleration.y = force.y / body.mass;
  body.acceleration.z = force.z / body.mass;

  return body;
}
