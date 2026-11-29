// GAME-PHYSICS-EXPLOSION-R004 — Propagate a shockwave through physics objects

import type { PhysicsBody, Vector3 } from '../../types/physics.js';
import { applyExplosionForce } from './force.js';

/**
 * Propagate a shockwave to all bodies within range.
 *
 * @param bodies - All physics bodies in the world
 * @param center - Explosion center position
 * @param bodyPositions - Map of body ID to position for distance calculation
 * @param forceMagnitude - Peak force magnitude
 * @param maxDistance - Maximum distance for shockwave
 * @returns Bodies affected by the shockwave
 */
export function propagateShockwave(
  bodies: PhysicsBody[],
  center: Vector3,
  bodyPositions: Map<string, Vector3>,
  forceMagnitude: number,
  maxDistance: number,
): { bodyId: string; distance: number }[] {
  const affected: { bodyId: string; distance: number }[] = [];

  for (const body of bodies) {
    const pos = bodyPositions.get(body.id);
    if (!pos) continue;

    const dx = pos.x - center.x;
    const dy = pos.y - center.y;
    const dz = pos.z - center.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance <= maxDistance && distance > 0) {
      const dir: Vector3 = { x: dx / distance, y: dy / distance, z: dz / distance };
      applyExplosionForce(body, dir, distance, forceMagnitude);
      affected.push({ bodyId: body.id, distance });
    }
  }

  return affected;
}
