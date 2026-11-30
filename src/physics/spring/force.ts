// GAME-PHYSICS-SPRING-R004 — Calculate spring force based on extension
// spec: GAME-PHYSICS-SPRING-R004

import { SpringState } from './create.js';

export interface SpringForceResult {
  force: { x: number; y: number; z: number };
  magnitude: number;
  extension: number;
}

/**
 * Calculate the spring force using Hooke's law: F = -k * x
 * where k is stiffness and x is the extension from rest length.
 * Also applies damping: F = -k*x - c*v
 */
export function calculateSpringForce(
  spring: SpringState,
  relativeVelocity: { x: number; y: number; z: number },
): SpringForceResult {
  // Calculate current direction and length
  const dx = spring.pointB.x - spring.pointA.x;
  const dy = spring.pointB.y - spring.pointA.y;
  const dz = spring.pointB.z - spring.pointA.z;
  const currentLength = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Calculate extension (positive = stretched, negative = compressed)
  const extension = currentLength - spring.restLength;

  // Avoid division by zero for zero-length springs
  const safeLength = Math.max(currentLength, 0.001);

  // Hooke's law: F = -k * x (direction along spring axis)
  const fx = -spring.stiffness * (dx / safeLength) * extension;
  const fy = -spring.stiffness * (dy / safeLength) * extension;
  const fz = -spring.stiffness * (dz / safeLength) * extension;

  // Damping force: F = -c * v (opposes relative velocity along spring axis)
  const velocityAlongSpring =
    (relativeVelocity.x * dx + relativeVelocity.y * dy + relativeVelocity.z * dz) / safeLength;

  const dampedFx = -spring.damping * (dx / safeLength) * velocityAlongSpring;
  const dampedFy = -spring.damping * (dy / safeLength) * velocityAlongSpring;
  const dampedFz = -spring.damping * (dz / safeLength) * velocityAlongSpring;

  // Total force — normalize -0 to +0 to avoid Object.is comparison failures
  const totalFx = fx + dampedFx || 0;
  const totalFy = fy + dampedFy || 0;
  const totalFz = fz + dampedFz || 0;
  const magnitude = Math.sqrt(totalFx * totalFx + totalFy * totalFy + totalFz * totalFz);

  spring.force = { x: totalFx, y: totalFy, z: totalFz };

  return {
    force: spring.force,
    magnitude,
    extension,
  };
}

/**
 * Update spring positions and recalculate force.
 */
export function updateSpringForce(
  spring: SpringState,
  newPointA: { x: number; y: number; z: number },
  newPointB: { x: number; y: number; z: number },
  relativeVelocity: { x: number; y: number; z: number },
): SpringForceResult {
  spring.pointA = { ...newPointA };
  spring.pointB = { ...newPointB };
  return calculateSpringForce(spring, relativeVelocity);
}

/**
 * Get the total energy stored in the spring (potential + kinetic).
 */
export function calculateSpringEnergy(
  spring: SpringState,
  mass: number,
  velocity: { x: number; y: number; z: number },
): number {
  // Potential energy: 0.5 * k * x^2
  const dx = spring.pointB.x - spring.pointA.x;
  const dy = spring.pointB.y - spring.pointA.y;
  const dz = spring.pointB.z - spring.pointA.z;
  const currentLength = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const extension = currentLength - spring.restLength;
  const potentialEnergy = 0.5 * spring.stiffness * extension * extension;

  // Kinetic energy: 0.5 * m * v^2
  const velocitySq = velocity.x * velocity.x + velocity.y * velocity.y + velocity.z * velocity.z;
  const kineticEnergy = 0.5 * mass * velocitySq;

  return potentialEnergy + kineticEnergy;
}
