// GAME-PHYSICS-GRAVITY-R004 — Move a kinematic body

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Move a kinematic body to a target position.
 * Kinematic bodies are not affected by gravity but can be directly positioned.
 *
 * @param body - The kinematic body to move
 * @param targetPosition - Target position to move to
 * @returns The body at the new position
 */
export function moveKinematic(body: PhysicsBody, targetPosition: Vector3): PhysicsBody {
  if (!body.isKinematic) return body;

  body.position.x = targetPosition.x;
  body.position.y = targetPosition.y;
  body.position.z = targetPosition.z;

  return body;
}
