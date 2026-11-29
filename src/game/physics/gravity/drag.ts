// GAME-PHYSICS-GRAVITY-R003 — Apply linear drag to a physics body

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Apply linear drag (damping) to a physics body each frame.
 * Drag reduces velocity over time to simulate air/water resistance.
 *
 * @param body - The physics body to apply drag to
 * @param deltaTime - Time step in seconds
 * @returns The body with drag-applied velocity
 */
export function applyDrag(body: PhysicsBody, deltaTime: number = 1 / 60): PhysicsBody {
  if (body.isStatic) return body;

  const dragFactor = 1 - body.linearDamping * deltaTime;
  body.velocity.x *= dragFactor;
  body.velocity.y *= dragFactor;
  body.velocity.z *= dragFactor;

  return body;
}
