// CITY-PROGRESSION-R001.3 — Grant rewards for a completed mission

import { getMission } from './create';
import { getCompletion } from './complete';

export interface PlayerRewards {
  totalXP: number;
  totalCredits: number;
  items: string[];
}

const playerRewards: Map<string, PlayerRewards> = new Map();

/**
 * Grant mission rewards.
 * CITY-PROGRESSION-R001.3
 */
export function grantRewards(playerId: string): PlayerRewards {
  const completion = getCompletion(playerId);
  if (!completion) return { totalXP: 0, totalCredits: 0, items: [] };

  const mission = getMission(completion.missionId);
  if (!mission) return { totalXP: 0, totalCredits: 0, items: [] };

  let xp = 0;
  let credits = 0;
  const items: string[] = [];

  for (const reward of mission.rewards) {
    if (reward.type === 'xp') xp += reward.amount;
    else if (reward.type === 'credits') credits += reward.amount;
    else if (reward.type === 'item' && reward.itemId) items.push(reward.itemId);
  }

  playerRewards.set(playerId, { totalXP: xp, totalCredits: credits, items });
  return { totalXP: xp, totalCredits: credits, items };
}

/**
 * Get rewards granted to a player.
 */
export function getRewards(playerId: string): PlayerRewards {
  return playerRewards.get(playerId) ?? { totalXP: 0, totalCredits: 0, items: [] };
}

/**
 * Clear rewards (for testing).
 */
export function clearRewards(): void {
  playerRewards.clear();
}
