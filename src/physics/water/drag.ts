// GAME-PHYSICS-WATER-R002 — Apply water drag to a moving object

import type { PhysicsBody } from '../../types/physics.js';

/** Default water drag coefficient (higher than air). */
const DEFAULT_WATER_DRAG = 0.8;

/**
 * Apply water drag (viscous resistance) to a body.
 * Water has much higher drag than air.
 *
 * @param body - The physics body
 * @param waterDrag - Water drag coefficient (default: 0.8)
 * @returns The body with reduced velocity
 */
export function applyWaterDrag(body: PhysicsBody, waterDrag: number = DEFAULT_WATER_DRAG): PhysicsBody {
  if (body.isStatic) return body;

  body.linearDamping = body.linearDamping + waterDrag * 0.5;

  return body;
}
