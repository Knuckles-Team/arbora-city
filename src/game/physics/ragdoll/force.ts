// GAME-PHYSICS-RAGDOLL-R003 — Apply forces to a ragdoll

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Apply a force to a ragdoll bone.
 *
 * @param body - The ragdoll bone body to apply force to
 * @param force - Force vector to apply
 * @returns The body with applied force
 */
export function applyRagdollForce(body: PhysicsBody, force: Vector3): PhysicsBody {
  if (body.isStatic || body.isKinematic) return body;

  body.velocity.x += force.x / body.mass;
  body.velocity.y += force.y / body.mass;
  body.velocity.z += force.z / body.mass;

  return body;
}
