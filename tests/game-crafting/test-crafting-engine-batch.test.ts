/**
 * @file test-crafting-engine-batch
 * spec: GAME-CRAFTING-ENGINE-R005
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  batchCraft,
  setBatchLimit,
  resetBatchCount,
  getBatchCount,
  getBatchLimit,
  getAllBatchLimits,
  type BatchResult,
} from '../../src/crafting/engine/batch';

let suffix = 0;
function uid(): string {
  return `-uc-${++suffix}`;
}

describe('batchCraft (R005)', () => {
  it('succeeds for a valid batch within default limit', () => {
    const rid = 'iron_ingot' + uid();
    const result = batchCraft(rid, 5, 1_000_000);
    expect(result.success).toBe(true);
    expect(result.batchId).toMatch(/^batch-/);
    expect(result.count).toBe(5);
    expect(result.recipeId).toBe(rid);
    expect(result.completedAt).toBe(1_000_000);
  });

  it('succeeds for a batch of 1', () => {
    const result = batchCraft('wood_plank' + uid(), 1, 2_000_000);
    expect(result.success).toBe(true);
    expect(result.count).toBe(1);
  });

  it('fails for count of 0', () => {
    const result = batchCraft('iron_ingot' + uid(), 0, 1_000);
    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid batch count');
  });

  it('fails for negative count', () => {
    const result = batchCraft('iron_ingot' + uid(), -1, 1_000);
    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid batch count');
  });

  it('fails when count exceeds default max batch size of 10', () => {
    const result = batchCraft('iron_ingot' + uid(), 11, 1_000);
    expect(result.success).toBe(false);
    expect(result.error).toBe('Maximum batch size is 10');
  });

  it('respects custom batch limit when set', () => {
    const rid = 'gold_bar' + uid();
    setBatchLimit(rid, 5);
    // Within custom limit
    expect(batchCraft(rid, 3, 1_000).success).toBe(true);
    // Exceeds custom limit
    const result = batchCraft(rid, 4, 2_000);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Batch limit exceeded');
  });

  it('tracks batch count across multiple batchCraft calls', () => {
    const rid = 'iron_ingot' + uid();
    setBatchLimit(rid, 10);
    batchCraft(rid, 3, 1_000);
    batchCraft(rid, 4, 2_000);
    expect(getBatchCount(rid)).toBe(7);

    // Next call should fail if it exceeds the limit
    const result = batchCraft(rid, 4, 3_000);
    expect(result.success).toBe(false);
  });

  it('caps batch limit at 100', () => {
    const rid = 'diamond' + uid();
    setBatchLimit(rid, 500);
    expect(getBatchLimit(rid)).toBe(100);
  });

  it('creates unique batchId per call', () => {
    const rid = 'torch' + uid();
    const r1 = batchCraft(rid, 1, 1_000);
    const r2 = batchCraft(rid, 1, 2_000);
    expect(r1.batchId).not.toBe(r2.batchId);
  });
});

describe('setBatchLimit and getBatchLimit', () => {
  it('sets and retrieves custom batch limit', () => {
    const rid = 'leather' + uid();
    setBatchLimit(rid, 25);
    expect(getBatchLimit(rid)).toBe(25);
  });

  it('caps maximum at 100', () => {
    const rid = 'iron_ingot' + uid();
    setBatchLimit(rid, 200);
    expect(getBatchLimit(rid)).toBe(100);
  });
});

describe('resetBatchCount', () => {
  it('resets batch count to 0', () => {
    const rid = 'stone' + uid();
    setBatchLimit(rid, 10);
    batchCraft(rid, 3, 1_000);
    expect(getBatchCount(rid)).toBe(3);

    resetBatchCount(rid);
    expect(getBatchCount(rid)).toBe(0);
  });

  it('handles non-existent recipe silently', () => {
    expect(() => resetBatchCount('non-existent')).not.toThrow();
  });
});

describe('getBatchCount', () => {
  it('returns current batch count for a recipe', () => {
    const rid = 'bone' + uid();
    setBatchLimit(rid, 20);
    expect(getBatchCount(rid)).toBe(0);
    batchCraft(rid, 7, 1_000);
    expect(getBatchCount(rid)).toBe(7);
  });

  it('returns 0 for a recipe with no batch tracking', () => {
    expect(getBatchCount('unknown_recipe' + uid())).toBe(0);
  });
});

describe('getAllBatchLimits', () => {
  it('returns a copy of all batch limits', () => {
    const rid1 = 'iron' + uid();
    const rid2 = 'wood' + uid();
    setBatchLimit(rid1, 10);
    setBatchLimit(rid2, 5);

    const all = getAllBatchLimits();
    expect(all.has(rid1)).toBe(true);
    expect(all.has(rid2)).toBe(true);

    // Modifying returned map should not affect the internal state
    all.clear();
    const fresh = getAllBatchLimits();
    expect(fresh.has(rid1)).toBe(true);
  });
});
