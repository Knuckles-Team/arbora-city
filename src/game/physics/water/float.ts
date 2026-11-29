// GAME-PHYSICS-WATER-R005 — Float objects on water

import type { PhysicsBody } from '../../types/physics.js';
import { calculateSubmergedFraction } from './buoyancy.js';
import { applyBuoyancy } from './buoyancy.js';
import { applyWaterDrag } from './drag.js';
import { detectWaterSurface } from './surface.js';

/**
 * Float a body on water surface.
 * This is a convenience function that applies all water effects at once.
 *
 * @param body - The physics body
 * @param waterSurfaceY - Water surface level
 * @param bodySize - Body size (for submerged fraction calculation)
 * @returns Whether the body is floating
 */
export function floatObject(
  body: PhysicsBody,
  waterSurfaceY: number,
  _bodySize: number = 2.0,
): boolean {
  if (body.isStatic) return false;

  const isInWater = detectWaterSurface(body.position.y, waterSurfaceY);

  if (!isInWater) {
    // Body is out of water, restore normal drag
    body.linearDamping = Math.max(0, body.linearDamping - 0.4);
    return false;
  }

  const submerged = calculateSubmergedFraction(body.position.y, waterSurfaceY);
  applyBuoyancy(body, waterSurfaceY, submerged);
  applyWaterDrag(body);

  return true;
}
