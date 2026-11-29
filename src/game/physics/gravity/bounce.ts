// GAME-PHYSICS-GRAVITY-R005 — Bounce a body on collision

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/** Default bounce restitution coefficient (0 = no bounce, 1 = full bounce). */
const DEFAULT_RESTITUTION = 0.5;

/**
 * Apply a bounce response to a body's velocity when it hits a surface.
 * Reverses the relevant velocity component with restitution.
 *
 * @param body - The physics body to bounce
 * @param normal - Surface normal at collision point
 * @param restitution - Bounciness (0 to 1, default 0.5)
 * @returns The body with bounced velocity
 */
export function bounce(
  body: PhysicsBody,
  normal: Vector3,
  restitution: number = DEFAULT_RESTITUTION,
): PhysicsBody {
  if (body.isStatic) return body;

  // Dot product of velocity and normal
  const dot = body.velocity.x * normal.x + body.velocity.y * normal.y + body.velocity.z * normal.z;

  // Only bounce if moving toward the surface
  if (dot < 0) {
    body.velocity.x -= (1 + restitution) * dot * normal.x;
    body.velocity.y -= (1 + restitution) * dot * normal.y;
    body.velocity.z -= (1 + restitution) * dot * normal.z;
  }

  return body;
}
