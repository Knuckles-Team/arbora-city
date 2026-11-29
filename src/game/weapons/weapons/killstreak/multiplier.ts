// GAME-WEAPONS-KILLSTREAK-R002

import { getKillstreakMultiplier, applyKillstreakMultiplier } from './count.js';

/**
 * Gets the current killstreak multiplier.
 */
export function getMultiplier(playerId: string): number {
  return getKillstreakMultiplier(playerId);
}

/**
 * Applies the killstreak multiplier to base damage.
 */
export function applyMultiplier(playerId: string, baseDamage: number): number {
  return applyKillstreakMultiplier(playerId, baseDamage);
}
