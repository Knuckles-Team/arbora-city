// CITY-AVATAR-R024 — Stabilize a ragdoll after impact

import type { PhysicsBody } from '../../types/physics.js';

/** Maximum velocity threshold for stabilization. */
const STABILIZE_VELOCITY_THRESHOLD = 0.5;

/**
 * Check if a ragdoll body has stabilized (velocity below threshold).
 *
 * @param body - The ragdoll body to check
 * @returns Whether the body has stabilized
 */
export function isStabilized(body: PhysicsBody): boolean {
  const speedSq = body.velocity.x * body.velocity.x + body.velocity.y * body.velocity.y + body.velocity.z * body.velocity.z;
  return speedSq < STABILIZE_VELOCITY_THRESHOLD * STABILIZE_VELOCITY_THRESHOLD;
}

/**
 * Stabilize a ragdoll body by reducing its velocity.
 *
 * @param body - The ragdoll body to stabilize
 * @param factor - Damping factor (0 to 1, lower = more damping)
 * @returns The body with reduced velocity
 */
export function stabilize(body: PhysicsBody, factor: number = 0.1): PhysicsBody {
  body.velocity.x *= factor;
  body.velocity.y *= factor;
  body.velocity.z *= factor;

  return body;
}
