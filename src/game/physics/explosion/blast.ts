// CITY-COMBAT-R023.3 — Calculate blast radius of an explosion

import { dexp, dlog } from '../../../engine/arch/detmath'
/**
 * Explosion blast parameters.
 */
export interface BlastParams {
  maxRadius: number; // maximum blast radius
  falloffExponent: number; // how force falls off with distance (default 2)
}

export const DEFAULT_BLAST: BlastParams = {
  maxRadius: 10,
  falloffExponent: 2,
};

/**
 * Calculate the blast force at a given distance from the explosion center.
 *
 * @param distance - Distance from explosion center
 * @param params - Blast parameters (default: DEFAULT_BLAST)
 * @returns The force at this distance
 */
export function calculateBlastForce(distance: number, params: BlastParams = DEFAULT_BLAST): number {
  if (distance <= 0) return Infinity;
  // 1 / distance^n via dexp(n * dlog(distance)); certified for distance in [0.1, 10], honest beyond.
  return 1 / dexp(params.falloffExponent * dlog(distance));
}

/**
 * Check if an object is within the blast radius.
 *
 * @param distance - Distance from explosion center
 * @param maxRadius - Maximum blast radius
 * @returns Whether within range
 */
export function isInBlastRadius(distance: number, maxRadius: number): boolean {
  return distance > 0 && distance <= maxRadius;
}
