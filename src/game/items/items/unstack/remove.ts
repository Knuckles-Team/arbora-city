// GAME-ITEMS-UNSTACK-R003 — Remove a partial item stack from inventory
// spec: GAME-ITEMS-UNSTACK-R003

import { type InventoryItem } from '../types.js';

export interface RemoveResult {
  success: boolean;
  instanceId: string;
  quantityRemoved: number;
  error?: string;
}

/**
 * Remove a partial quantity from an item stack.
 * Does not remove the entire stack (that would be destroy).
 */
export function removePartialStack(
  inventory: Map<string, InventoryItem>,
  instanceId: string,
  quantity: number,
): RemoveResult {
  const item = inventory.get(instanceId);
  if (!item) {
    return { success: false, instanceId, quantityRemoved: 0, error: `Item ${instanceId} not found` };
  }

  if (quantity <= 0) {
    return { success: false, instanceId, quantityRemoved: 0, error: 'Quantity must be greater than 0' };
  }

  if (quantity >= item.quantity) {
    return { success: false, instanceId, quantityRemoved: 0, error: `Cannot remove ${quantity} from stack of ${item.quantity}; use destroy for full removal` };
  }

  item.quantity -= quantity;

  return {
    success: true,
    instanceId,
    quantityRemoved: quantity,
  };
}

/**
 * Remove the remainder of a stack after a split (remove the newly created partial stack).
 */
export function removeAfterSplit(
  inventory: Map<string, InventoryItem>,
  newInstanceId: string,
): RemoveResult {
  const item = inventory.get(newInstanceId);
  if (!item) {
    return { success: false, instanceId: newInstanceId, quantityRemoved: 0, error: `Split instance ${newInstanceId} not found` };
  }

  const quantity = item.quantity;
  inventory.delete(newInstanceId);

  return {
    success: true,
    instanceId: newInstanceId,
    quantityRemoved: quantity,
  };
}
