// GAME-ECONOMY-REWARDS-R008 — Claim a pending reward
// spec: GAME-ECONOMY-REWARDS-R008

import { InventoryItem } from '../../../items/items/types.js';
import { earnMoney } from '../currency/earn.js';
import { getWallet, createWallet } from '../currency/create.js';

export interface PendingReward {
  rewardId: string;
  playerId: string;
  type: 'currency' | 'item' | 'xp';
  amount: number;
  itemId?: string;
  expiresAt: number;
  claimed: boolean;
  createdAt: number;
}

export interface ClaimResult {
  success: boolean;
  rewardId: string;
  amount: number;
  error?: string;
}

const pendingRewards: Map<string, PendingReward> = new Map();

/**
 * Queue a pending reward for a player.
 */
export function queueReward(
  playerId: string,
  type: PendingReward['type'],
  amount: number,
  itemId?: string,
  expiresHours: number = 24,
): string {
  const rewardId = `pending_${playerId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const reward: PendingReward = {
    rewardId,
    playerId,
    type,
    amount,
    itemId,
    expiresAt: Date.now() + expiresHours * 3600000,
    claimed: false,
    createdAt: Date.now(),
  };
  pendingRewards.set(rewardId, reward);
  return rewardId;
}

/**
 * Claim a pending reward.
 * For currency: adds to wallet. For items: returns the item ID for inventory addition.
 */
export function claimReward(
  rewardId: string,
  inventory?: Map<string, InventoryItem>,
  playerId?: string,
): ClaimResult {
  const reward = pendingRewards.get(rewardId);
  if (!reward) {
    return { success: false, rewardId, amount: 0, error: `Reward ${rewardId} not found` };
  }

  if (reward.claimed) {
    return { success: false, rewardId, amount: 0, error: 'Reward already claimed' };
  }

  if (Date.now() > reward.expiresAt) {
    return { success: false, rewardId, amount: 0, error: 'Reward has expired' };
  }

  reward.claimed = true;

  // Process based on type
  if (reward.type === 'currency' && playerId) {
    const wallet = getWallet(playerId) || createWallet(playerId, 0);
    earnMoney(playerId, reward.amount, rewardId);
  }
  // Item grant is handled by the item reward system

  return { success: true, rewardId, amount: reward.amount };
}

/**
 * Get all pending rewards for a player.
 */
export function getPlayerRewards(playerId: string): PendingReward[] {
  const result: PendingReward[] = [];
  for (const reward of pendingRewards.values()) {
    if (reward.playerId === playerId && !reward.claimed) {
      result.push(reward);
    }
  }
  return result;
}

/**
 * Clean up expired rewards.
 */
export function cleanExpired(now: number): number {
  let cleaned = 0;
  for (const [id, reward] of pendingRewards.entries()) {
    if (now > reward.expiresAt) {
      pendingRewards.delete(id);
      cleaned++;
    }
  }
  return cleaned;
}
