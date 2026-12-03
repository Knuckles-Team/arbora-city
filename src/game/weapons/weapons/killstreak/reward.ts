// CITY-COMBAT-R006.6

import { grantKillstreakReward } from './count.js';

/**
 * Grants a killstreak reward.
 */
export function grantReward(playerId: string): number {
  return grantKillstreakReward(playerId);
}
