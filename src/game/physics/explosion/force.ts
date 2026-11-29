// GAME-PHYSICS-EXPLOSION-R002 — Apply explosion force to a physics body

import type { PhysicsBody, Vector3 } from '../../types/physics.js';
import { calculateBlastForce, DEFAULT_BLAST } from './blast.js';

/**
 * Apply an explosion force to a body at the given distance.
 * Force is directed away from the explosion center.
 *
 * @param body - The physics body to apply force to
 * @param direction - Normalized direction away from explosion center
 * @param distance - Distance from explosion center
 * @param forceMagnitude - Peak force at distance 1
 * @param params - Blast parameters (default: DEFAULT_BLAST)
 * @returns The body with updated velocity
 */
export function applyExplosionForce(
  body: PhysicsBody,
  direction: Vector3,
  distance: number,
  forceMagnitude: number,
  params: typeof DEFAULT_BLAST = DEFAULT_BLAST,
): PhysicsBody {
  if (body.isStatic) return body;

  const blastForce = calculateBlastForce(distance, params);
  const scaledForce = blastForce * forceMagnitude;

  body.velocity.x += direction.x * scaledForce;
  body.velocity.y += direction.y * scaledForce;
  body.velocity.z += direction.z * scaledForce;

  return body;
}
