// GAME-ECONOMY-REWARDS-R007 — Apply daily login bonus reward
// spec: GAME-ECONOMY-REWARDS-R007

export interface DailyBonusState {
  playerId: string;
  lastLogin: number;
  consecutiveDays: number;
  dailyRewardId: string;
  claimed: boolean;
}

export interface DailyBonusResult {
  success: boolean;
  bonus: DailyBonusState | null;
  streakBonus: number;
  message: string;
  error?: string;
}

/**
 * Check and grant a daily login bonus.
 * Rewards scale with consecutive login streak (day 1-7).
 */
export function applyDailyBonus(
  state: DailyBonusState,
  now: number,
): DailyBonusResult {
  const lastLogin = state.lastLogin;
  const msPerDay = 86400000; // 24 hours

  const daysSinceLastLogin = Math.floor((now - lastLogin) / msPerDay);

  if (state.claimed) {
    return {
      success: false,
      bonus: state,
      streakBonus: 0,
      message: 'Daily bonus already claimed today',
    };
  }

  // Reset streak if more than 1 day since last login
  let newStreak: number;
  if (daysSinceLastLogin === 0) {
    // Same day, already claimed
    return {
      success: false,
      bonus: state,
      streakBonus: 0,
      message: 'Already claimed today',
    };
  } else if (daysSinceLastLogin <= 2) {
    // Continue streak
    newStreak = state.consecutiveDays + 1;
  } else {
    // Streak broken
    newStreak = 1;
  }

  // Cap streak at 7 days
  if (newStreak > 7) newStreak = 7;

  // Calculate bonus based on streak
  const streakBonus = newStreak; // Bonus multiplier
  const baseReward = 100; // Base currency
  const totalReward = baseReward * streakBonus;

  state.lastLogin = now;
  state.consecutiveDays = newStreak;
  state.claimed = true;

  const message = newStreak > 1
    ? `${newStreak}-day streak! Bonus: ${totalReward} (×${streakBonus})`
    : `Welcome back! Reward: ${totalReward}`;

  return {
    success: true,
    bonus: state,
    streakBonus,
    message,
  };
}

/** Reset the daily bonus state (e.g., when the day resets). */
export function resetDailyClaim(state: DailyBonusState): void {
  state.claimed = false;
}

/** Check if the bonus is available for claiming. */
export function isAvailable(state: DailyBonusState): boolean {
  return !state.claimed;
}
