// GAME-ECONOMY-REWARDS-R002 — Roll a reward from a reward table
// spec: GAME-ECONOMY-REWARDS-R002

import { type RewardEntry, getTable } from './define.js';

export interface RollResult {
  success: boolean;
  tableId: string;
  reward: RewardEntry | null;
  rolledValue: number;
  error?: string;
}

/**
 * Roll a reward from a table using weighted random selection.
 * Each entry has a probability; the roll determines which entry is selected.
 */
export function rollReward(tableId: string): RollResult {
  const table = getTable(tableId);
  if (!table) {
    return { success: false, tableId, reward: null, rolledValue: 0, error: `Reward table ${tableId} not found` };
  }

  const rolledValue = Math.random();
  let cumulative = 0;

  for (const entry of table.entries) {
    cumulative += entry.probability;
    if (rolledValue < cumulative) {
      return { success: true, tableId, reward: entry, rolledValue };
    }
  }

  // Fallback to last entry (handles floating point edge cases)
  return {
    success: true,
    tableId,
    reward: table.entries[table.entries.length - 1],
    rolledValue,
  };
}

/** Roll multiple rewards at once (e.g., 5-star guarantee). */
export function rollMultiple(tableId: string, count: number): RollResult[] {
  const results: RollResult[] = [];
  for (let i = 0; i < count; i++) {
    results.push(rollReward(tableId));
  }
  return results;
}

/**
 * Get the expected value of a reward table (weighted average amount).
 */
export function getExpectedValue(tableId: string): number {
  const table = getTable(tableId);
  if (!table) return 0;

  let expectedValue = 0;
  for (const entry of table.entries) {
    expectedValue += entry.amount * entry.probability;
  }

  return Math.round(expectedValue * 100) / 100;
}
