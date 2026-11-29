// GAME-ECONOMY-REWARDS-R006 — Display reward summary
// spec: GAME-ECONOMY-REWARDS-R006

import { type RewardEntry } from './define.js';

export interface RewardSummary {
  totalRewards: number;
  totalCurrency: number;
  totalXp: number;
  items: string[];
  breakdown: Array<{ name: string; amount: number; type: string }>;
  formatted: string;
}

/**
 * Build a summary from a collection of reward results.
 * Groups and totals all rewards for display.
 */
export function buildSummary(rewards: RewardEntry[]): RewardSummary {
  let totalCurrency = 0;
  let totalXp = 0;
  const items: string[] = [];
  const breakdown: Array<{ name: string; amount: number; type: string }> = [];

  for (const reward of rewards) {
    breakdown.push({ name: reward.name, amount: reward.amount, type: reward.type });

    switch (reward.type) {
      case 'currency':
        totalCurrency += reward.amount;
        break;
      case 'xp':
        totalXp += reward.amount;
        break;
      case 'item':
        items.push(reward.name);
        break;
    }
  }

  return {
    totalRewards: rewards.length,
    totalCurrency,
    totalXp,
    items,
    breakdown,
    formatted: formatSummary(rewards),
  };
}

/** Format a reward summary as text. */
export function formatSummary(rewards: RewardEntry[]): string {
  const parts: string[] = [];

  for (const reward of rewards) {
    switch (reward.type) {
      case 'currency':
        parts.push(`💰 ${reward.name}: $${reward.amount.toLocaleString()}`);
        break;
      case 'xp':
        parts.push(`⭐ ${reward.name}: ${reward.amount.toLocaleString()} XP`);
        break;
      case 'item':
        parts.push(`🎁 ${reward.name}: ${reward.itemId ?? 'unknown item'}`);
        break;
    }
  }

  return parts.join('\n');
}

/** Check if any reward was currency. */
export function hasCurrency(rewards: RewardEntry[]): boolean {
  return rewards.some(r => r.type === 'currency');
}
