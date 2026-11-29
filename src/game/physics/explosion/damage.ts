// GAME-PHYSICS-EXPLOSION-R003 — Calculate damage from an explosion

import { calculateBlastForce, DEFAULT_BLAST, isInBlastRadius } from './blast.js';

/**
 * Calculate damage dealt by an explosion at a given distance.
 *
 * @param distance - Distance from explosion center
 * @param maxDamage - Maximum damage at close range
 * @param params - Blast parameters (default: DEFAULT_BLAST)
 * @returns Damage value (0 if outside radius)
 */
export function calculateDamage(
  distance: number,
  maxDamage: number,
  params: typeof DEFAULT_BLAST = DEFAULT_BLAST,
): number {
  if (!isInBlastRadius(distance, params.maxRadius)) return 0;

  const blastForce = calculateBlastForce(distance, params);
  return Math.min(maxDamage, blastForce * maxDamage);
}
