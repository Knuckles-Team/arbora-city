// GAME-ECONOMY-REWARDS-R003 — Grant currency reward to a player
// spec: GAME-ECONOMY-REWARDS-R003

import { RewardEntry } from './define.js';
import { earnMoney } from '../currency/earn.js';
import { getWallet, createWallet } from '../currency/create.js';
import type { Wallet } from '../currency/types.js';

export interface CurrencyRewardResult {
  success: boolean;
  reward: RewardEntry | null;
  amount: number;
  playerId: string;
  error?: string;
}

/**
 * Grant a currency reward to a player.
 * This adds currency to the player's wallet.
 */
export function grantCurrencyReward(
  playerId: string,
  reward: RewardEntry,
): CurrencyRewardResult {
  if (reward.type !== 'currency') {
    return { success: false, reward, amount: 0, playerId, error: `Reward is not currency type (it's ${reward.type})` };
  }

  if (reward.amount <= 0) {
    return { success: false, reward, amount: 0, playerId, error: 'Reward amount must be positive' };
  }

  // Get the player's wallet and earn the currency
  let wallet = getWallet(playerId);
  if (!wallet) {
    // Create wallet if not exists (fallback)
    wallet = createWallet(playerId, 0);
  }

  // Earn the currency (side-effect on wallet)
  earnMoney(playerId, reward.amount, `reward_${reward.rewardId}`);

  return {
    success: true,
    reward,
    amount: reward.amount,
    playerId,
  };
}

/**
 * Grant a fixed currency amount as a reward.
 */
export function grantFixedCurrency(playerId: string, amount: number): CurrencyRewardResult {
  return grantCurrencyReward(playerId, {
    rewardId: `fixed_${amount}`,
    name: `Currency reward: ${amount}`,
    type: 'currency',
    amount,
    probability: 1.0,
    description: `Awarded ${amount} currency`,
  });
}
