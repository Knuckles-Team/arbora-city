// spec: REWARDS-R001

import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => { vi.resetModules(); });

describe('defineTable — valid table', () => {
  it('creates a reward table with valid entries', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [
      { rewardId: 'r1', name: 'Gold', type: 'currency' as const, amount: 100, probability: 0.7, description: '100 gold coins' },
      { rewardId: 'r2', name: 'Sword', type: 'item' as const, amount: 0, probability: 0.3, itemId: 'sword_01', description: 'Iron sword' },
    ];
    const result = defineTable('table-1', 'Common Rewards', 'Random rewards from a chest', entries, false);
    expect(result.success).toBe(true);
    expect(result.table!.tableId).toBe('table-1');
    expect(result.table!.name).toBe('Common Rewards');
    expect(result.table!.description).toBe('Random rewards from a chest');
    expect(result.table!.entries).toHaveLength(2);
    expect(result.table!.isDaily).toBe(false);
  });

  it('marks table as daily when isDaily is true', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [{ rewardId: 'r1', name: 'Daily Gold', type: 'currency' as const, amount: 50, probability: 1.0, description: 'Daily' }];
    const result = defineTable('daily-1', 'Daily Rewards', 'Daily login', entries, true);
    expect(result.success).toBe(true);
    expect(result.table!.isDaily).toBe(true);
  });

  it('allows a single entry with probability 1.0', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [{ rewardId: 'r1', name: 'Sure', type: 'currency' as const, amount: 25, probability: 1.0, description: 'Always' }];
    const result = defineTable('sure-1', 'Sure Thing', 'Guaranteed', entries);
    expect(result.success).toBe(true);
    expect(result.table!.entries).toHaveLength(1);
  });

  it('stores entry details', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [{ rewardId: 'xp-bonus', name: 'XP Bonus', type: 'xp' as const, amount: 500, probability: 1.0, description: 'XP' }];
    const result = defineTable('xp-tbl', 'XP Rewards', 'Give XP', entries);
    expect(result.table!.entries[0].rewardId).toBe('xp-bonus');
    expect(result.table!.entries[0].type).toBe('xp');
    expect(result.table!.entries[0].amount).toBe(500);
  });
});

describe('defineTable — validation', () => {
  it('rejects empty entries', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const result = defineTable('empty', 'Empty', 'No entries', []);
    expect(result.success).toBe(false);
    expect(result.error).toBe('Reward table must have at least one entry');
  });

  it('rejects probabilities summing too far from 1.0', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [
      { rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 0.5, description: 'A' },
      { rewardId: 'r2', name: 'B', type: 'currency' as const, amount: 20, probability: 0.5, description: 'B' },
      { rewardId: 'r3', name: 'C', type: 'currency' as const, amount: 30, probability: 0.5, description: 'C' },
    ];
    const result = defineTable('bad', 'Bad', 'Bad probs', entries);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Probabilities sum to 1.5');
  });

  it('rejects negative probability', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [
      { rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 1.5, description: 'A' },
      { rewardId: 'r2', name: 'B', type: 'currency' as const, amount: 20, probability: 0.5, description: 'B' },
    ];
    const result = defineTable('neg', 'Neg', 'Neg prob', entries);
    expect(result.success).toBe(false);
  });

  it('allows probability sum within tolerance', async () => {
    const { defineTable } = await import('../../src/economy/rewards/define');
    const entries = [
      { rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 0.999, description: 'A' },
      { rewardId: 'r2', name: 'B', type: 'currency' as const, amount: 20, probability: 0.001, description: 'B' },
    ];
    const result = defineTable('tol', 'Tol', 'Margin', entries);
    expect(result.success).toBe(true);
  });

  it('allows overwrites of same tableId', async () => {
    const { defineTable, getTable, listTables } = await import('../../src/economy/rewards/define');
    defineTable('dup', 'Old', 'Old desc', [{ rewardId: 'r1', name: 'Old', type: 'currency' as const, amount: 10, probability: 1.0, description: 'Old' }]);
    defineTable('dup', 'New', 'New desc', [{ rewardId: 'r2', name: 'New', type: 'currency' as const, amount: 20, probability: 1.0, description: 'New' }]);
    const table = getTable('dup');
    expect(table!.name).toBe('New');
    expect(listTables()).toHaveLength(1);
  });
});

describe('getTable, listTables, getDailyTables', () => {
  it('getTable returns undefined for non-existent table', async () => {
    const { getTable } = await import('../../src/economy/rewards/define');
    expect(getTable('nonexistent')).toBeUndefined();
  });

  it('listTables returns all registered tables', async () => {
    const { defineTable, listTables } = await import('../../src/economy/rewards/define');
    defineTable('t1', 'T1', 'D1', [{ rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 1.0, description: 'A' }]);
    defineTable('t2', 'T2', 'D2', [{ rewardId: 'r1', name: 'B', type: 'xp' as const, amount: 10, probability: 1.0, description: 'B' }]);
    const tables = listTables();
    expect(tables).toHaveLength(2);
    expect(tables[0].tableId).toBe('t1');
    expect(tables[1].tableId).toBe('t2');
  });

  it('getDailyTables filters correctly', async () => {
    const { defineTable, getDailyTables } = await import('../../src/economy/rewards/define');
    defineTable('daily-1', 'DA', 'A', [{ rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 1.0, description: 'A' }], true);
    defineTable('t1', 'N', 'B', [{ rewardId: 'r1', name: 'B', type: 'currency' as const, amount: 20, probability: 1.0, description: 'B' }], false);
    defineTable('daily-2', 'DB', 'C', [{ rewardId: 'r1', name: 'C', type: 'currency' as const, amount: 30, probability: 1.0, description: 'C' }], true);
    const dailyTables = getDailyTables();
    expect(dailyTables).toHaveLength(2);
    expect(dailyTables[0].tableId).toBe('daily-1');
    expect(dailyTables[1].tableId).toBe('daily-2');
  });

  it('getDailyTables returns empty when no daily', async () => {
    const { defineTable, getDailyTables } = await import('../../src/economy/rewards/define');
    defineTable('t1', 'N', 'A', [{ rewardId: 'r1', name: 'A', type: 'currency' as const, amount: 10, probability: 1.0, description: 'A' }]);
    expect(getDailyTables()).toHaveLength(0);
  });
});
