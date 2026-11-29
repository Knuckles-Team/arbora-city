// GAME-ITEMS-UNSTACK-R001 — Split an item stack into two stacks
// spec: GAME-ITEMS-UNSTACK-R001

import { type InventoryItem, type ItemDefinition } from '../types.js';

/** Lookup function to check stackability. */
export type LookupItemDefinition = (id: string) => ItemDefinition | undefined;

export interface SplitResult {
  success: boolean;
  originalInstanceId: string;
  newInstanceId: string;
  originalQuantity: number;
  splitQuantity: number;
  error?: string;
}

/**
 * Split a stack of items into two separate stacks.
 * Splits off the requested quantity into a new instance.
 */
export function splitStack(
  inventory: Map<string, InventoryItem>,
  instanceId: string,
  splitQuantity: number,
  lookupDef: LookupItemDefinition,
): SplitResult {
  const item = inventory.get(instanceId);
  if (!item) {
    return { success: false, originalInstanceId: instanceId, newInstanceId: '', originalQuantity: 0, splitQuantity: 0, error: `Instance ${instanceId} not found` };
  }

  if (splitQuantity <= 0) {
    return { success: false, originalInstanceId: instanceId, newInstanceId: '', originalQuantity: item.quantity, splitQuantity: 0, error: 'Split quantity must be greater than 0' };
  }

  if (splitQuantity >= item.quantity) {
    return { success: false, originalInstanceId: instanceId, newInstanceId: '', originalQuantity: item.quantity, splitQuantity: 0, error: 'Split quantity must be less than total stack' };
  }

  // Check if the item is stackable (via definition)
  const definition = lookupDef(item.definitionId);
  if (!definition || !definition.stackable) {
    return { success: false, originalInstanceId: instanceId, newInstanceId: '', originalQuantity: item.quantity, splitQuantity: 0, error: 'Non-stackable item cannot be split' };
  }

  // Create the new stack instance
  const newId = `${instanceId}_split_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const newItem: InventoryItem = {
    ...item,
    instanceId: newId,
    quantity: splitQuantity,
  };

  // Reduce the original stack
  item.quantity -= splitQuantity;

  // Update the original if it's now empty
  if (item.quantity <= 0) {
    inventory.delete(instanceId);
  }

  // Add the new stack
  inventory.set(newId, newItem);

  return {
    success: true,
    originalInstanceId: instanceId,
    newInstanceId: newId,
    originalQuantity: item.quantity,
    splitQuantity,
  };
}

/**
 * Get the largest valid split from a stack.
 */
export function getMaxSplit(
  inventory: Map<string, InventoryItem>,
  instanceId: string,
  _lookupDef: LookupItemDefinition,
): number {
  const item = inventory.get(instanceId);
  if (!item || item.quantity <= 1) return 0;
  return item.quantity - 1;
}

/**
 * Split exactly half (rounded down) from a stack.
 */
export function splitHalf(
  inventory: Map<string, InventoryItem>,
  instanceId: string,
  lookupDef: LookupItemDefinition,
): SplitResult {
  const item = inventory.get(instanceId);
  if (!item || item.quantity <= 1) {
    return { success: false, originalInstanceId: instanceId, newInstanceId: '', originalQuantity: item?.quantity ?? 0, splitQuantity: 0, error: 'Cannot split a single item' };
  }

  const half = Math.floor(item.quantity / 2);
  return splitStack(inventory, instanceId, half, lookupDef);
}
