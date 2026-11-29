// GAME-PHYSICS-WATER-R001 — Apply buoyancy force to an object in water

import type { PhysicsBody, Vector3 } from '../../types/physics.js';

/** Default water density (relative to object density). */
const DEFAULT_WATER_DENSITY = 1.0;

/**
 * Apply buoyancy force to a physics body.
 * Buoyancy = water_density * displaced_volume * gravity — proportional to submerged portion.
 *
 * @param body - The physics body in water
 * @param waterSurfaceY - Y level of the water surface
 * @param submergedFraction - How much of the body is submerged (0 to 1)
 * @param waterDensity - Water density multiplier (default: 1.0)
 * @returns The body with buoyancy-applied velocity
 */
export function applyBuoyancy(
  body: PhysicsBody,
  waterSurfaceY: number,
  submergedFraction: number,
  waterDensity: number = DEFAULT_WATER_DENSITY,
): PhysicsBody {
  if (body.isStatic) return body;

  const gravity = -9.81;
  const buoyancyForce = waterDensity * submergedFraction * body.mass * Math.abs(gravity);

  // Apply upward buoyancy force
  body.velocity.y += (buoyancyForce / body.mass) * 0.016; // per frame approximation

  return body;
}

/**
 * Calculate how submerged a body is relative to a water surface.
 *
 * @param bodyPosition - Body Y position
 * @param waterSurfaceY - Water surface level
 * @returns Submerged fraction (0 = fully above, 1 = fully below)
 */
export function calculateSubmergedFraction(bodyPositionY: number, waterSurfaceY: number): number {
  if (bodyPositionY <= waterSurfaceY) return 1.0;
  if (bodyPositionY >= waterSurfaceY + 2.0) return 0.0;
  return 1.0 - (bodyPositionY - waterSurfaceY) / 2.0;
}
