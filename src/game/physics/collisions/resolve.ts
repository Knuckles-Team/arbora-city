// GAME-PHYSICS-COLLISIONS-R003 — Resolve collision between two bodies

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/**
 * Resolve a collision between two physics bodies by separating them.
 * Applies impulse-based response to push bodies apart along the contact normal.
 *
 * @param bodyA - First body involved in collision
 * @param bodyB - Second body involved in collision
 * @param separation - Separation distance to apply (penetration depth)
 * @returns The resolved velocities after collision response
 */
export function resolveCollision(
  bodyA: PhysicsBody,
  bodyB: PhysicsBody,
  separation: number,
): { velocityA: Vector3; velocityB: Vector3 } {
  const totalMass = bodyA.mass + bodyB.mass;
  if (totalMass === 0) {
    return { velocityA: { ...bodyA.velocity }, velocityB: { ...bodyB.velocity } };
  }

  const impulse = separation / totalMass;

  // Apply impulse opposite directions based on mass ratio
  const velocityA: Vector3 = {
    x: bodyA.velocity.x - impulse * bodyB.mass * (bodyA.velocity.x - bodyB.velocity.x) / totalMass,
    y: bodyA.velocity.y - impulse * bodyB.mass * (bodyA.velocity.y - bodyB.velocity.y) / totalMass,
    z: bodyA.velocity.z - impulse * bodyB.mass * (bodyA.velocity.z - bodyB.velocity.z) / totalMass,
  };

  const velocityB: Vector3 = {
    x: bodyB.velocity.x + impulse * bodyA.mass * (bodyA.velocity.x - bodyB.velocity.x) / totalMass,
    y: bodyB.velocity.y + impulse * bodyA.mass * (bodyA.velocity.y - bodyB.velocity.y) / totalMass,
    z: bodyB.velocity.z + impulse * bodyA.mass * (bodyA.velocity.z - bodyB.velocity.z) / totalMass,
  };

  return { velocityA, velocityB };
}
