// GAME-ECONOMY-REWARDS-R005 — Grant XP reward
// spec: GAME-ECONOMY-REWARDS-R005

import { RewardEntry } from './define.js';

export interface PlayerXpState {
  totalXp: number;
  level: number;
  xpForNextLevel: number;
}

export interface XpRewardResult {
  success: boolean;
  reward: RewardEntry | null;
  xpGranted: number;
  leveledUp: boolean;
  newLevel: number;
  error?: string;
}

/**
 * Grant XP from a reward entry to a player.
 * Updates the player's XP state and checks for level-up.
 */
export function grantXpReward(
  state: PlayerXpState,
  reward: RewardEntry,
): XpRewardResult {
  if (reward.type !== 'xp') {
    return { success: false, reward, xpGranted: 0, leveledUp: false, newLevel: state.level, error: `Reward is not XP type (it's ${reward.type})` };
  }

  if (reward.amount <= 0) {
    return { success: false, reward, xpGranted: 0, leveledUp: false, newLevel: state.level, error: 'XP reward amount must be positive' };
  }

  const xpGranted = reward.amount;
  const xpBefore = state.totalXp;
  state.totalXp += xpGranted;

  // Check for level-up
  let leveledUp = false;
  let newLevel = state.level;

  while (state.totalXp >= state.xpForNextLevel) {
    state.totalXp -= state.xpForNextLevel;
    state.level += 1;
    state.xpForNextLevel = Math.round(state.xpForNextLevel * 1.5); // Scale requirement
    newLevel = state.level;
    leveledUp = true;
  }

  return {
    success: true,
    reward,
    xpGranted,
    leveledUp,
    newLevel,
  };
}

/** Get XP remaining until next level. */
export function xpRemaining(state: PlayerXpState): number {
  return Math.max(0, state.xpForNextLevel - state.totalXp);
}

/** Get XP progress as a percentage (0-100). */
export function xpProgress(state: PlayerXpState): number {
  if (state.xpForNextLevel <= 0) return 100;
  return Math.round((state.totalXp / state.xpForNextLevel) * 100);
}
