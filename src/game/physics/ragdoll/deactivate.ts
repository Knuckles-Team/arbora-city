// GAME-PHYSICS-RAGDOLL-R005 — Deactivate ragdoll physics

import type { PhysicsBody } from '../../types/physics.js';

/**
 * Deactivate ragdoll physics on a character body.
 * Returns the body to normal (kinematic) state.
 *
 * @param body - The ragdoll body to deactivate
 * @returns The body in deactivated state
 */
export function deactivateRagdoll(body: PhysicsBody): PhysicsBody {
  body.isKinematic = true;
  body.isStatic = false;
  body.velocity.x = 0;
  body.velocity.y = 0;
  body.velocity.z = 0;

  return body;
}
