// GAME-CRAFTING-ENGINE-R005
// Batch craft multiple copies of an item at once.

import { RecipeId, CraftedItem } from '../types.js';

/**
 * Internal store of batch counts.
 */
const batchLimits: Map<RecipeId, { maxBatch: number; currentBatch: number }> = new Map();

/**
 * Maximum items that can be batch-crafted at once.
 */
const DEFAULT_MAX_BATCH = 10;

/**
 * Set the batch limit for a recipe.
 */
export function setBatchLimit(recipeId: RecipeId, maxBatch: number): void {
  batchLimits.set(recipeId, {
    maxBatch: Math.min(maxBatch, 100),
    currentBatch: 0,
  });
}

/**
 * Craft a batch of items.
 * Implements GAME-CRAFTING-ENGINE-R005.
 * @param recipeId - The recipe to batch craft.
 * @param count - Number of copies to craft.
 * @param now - Current timestamp.
 * @returns The batch result with output items.
 */
export function batchCraft(
  recipeId: RecipeId,
  count: number,
  now: number,
): BatchResult {
  if (count < 1) {
    return { success: false, error: 'Invalid batch count' };
  }

  if (count > DEFAULT_MAX_BATCH) {
    return { success: false, error: `Maximum batch size is ${DEFAULT_MAX_BATCH}` };
  }

  const limitEntry = batchLimits.get(recipeId);
  if (limitEntry && limitEntry.currentBatch + count > limitEntry.maxBatch) {
    return {
      success: false,
      error: `Batch limit exceeded. Current: ${limitEntry.currentBatch}, Limit: ${limitEntry.maxBatch}`,
    };
  }

  // Track the batch
  if (!limitEntry) {
    batchLimits.set(recipeId, {
      maxBatch: DEFAULT_MAX_BATCH,
      currentBatch: count,
    });
  } else {
    limitEntry.currentBatch += count;
  }

  return {
    success: true,
    batchId: `batch-${recipeId}-${now}`,
    count,
    recipeId,
    completedAt: now,
  };
}

/**
 * Reset the batch counter for a recipe.
 */
export function resetBatchCount(recipeId: RecipeId): void {
  const entry = batchLimits.get(recipeId);
  if (entry) entry.currentBatch = 0;
}

/**
 * Get the current batch count for a recipe.
 */
export function getBatchCount(recipeId: RecipeId): number {
  const entry = batchLimits.get(recipeId);
  return entry?.currentBatch ?? 0;
}

/**
 * Get the batch limit for a recipe.
 */
export function getBatchLimit(recipeId: RecipeId): number {
  const entry = batchLimits.get(recipeId);
  return entry?.maxBatch ?? DEFAULT_MAX_BATCH;
}

/**
 * Result of a batch craft operation.
 */
export interface BatchResult {
  success: boolean;
  batchId?: string;
  count?: number;
  recipeId?: string;
  error?: string;
  completedAt?: number;
}

/**
 * Get all batch limits.
 */
export function getAllBatchLimits(): Map<RecipeId, { maxBatch: number; currentBatch: number }> {
  return new Map(batchLimits);
}
