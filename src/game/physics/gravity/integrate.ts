// GAME-PHYSICS-GRAVITY-R002 — Integrate velocity to update position

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Integrate body velocity by the given time delta to update its position.
 *
 * @param body - The physics body to integrate
 * @param deltaTime - Time step in seconds
 * @returns The body with updated position
 */
export function integrateVelocity(body: PhysicsBody, deltaTime: number = 1 / 60): PhysicsBody {
  if (body.isStatic) return body;

  body.position.x += body.velocity.x * deltaTime;
  body.position.y += body.velocity.y * deltaTime;
  body.position.z += body.velocity.z * deltaTime;

  return body;
}
