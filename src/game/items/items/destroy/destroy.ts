// GAME-ITEMS-DESTROY-R001 — Destroy an item
// spec: GAME-ITEMS-DESTROY-R001

import { type InventoryItem } from '../types.js';

export interface DestroyResult {
  success: boolean;
  itemId: string;
  instanceId: string;
  quantityDestroyed: number;
  effectPlayed: boolean;
  error?: string;
}

/**
 * Destroy an item (or quantity of an item) from the inventory.
 */
export function destroyItem(
  inventory: Map<string, InventoryItem>,
  instanceId: string,
  quantity: number = 1,
): DestroyResult {
  const item = inventory.get(instanceId);
  if (!item) {
    return { success: false, itemId: instanceId, instanceId, quantityDestroyed: 0, effectPlayed: false, error: `Item instance ${instanceId} not found` };
  }

  if (item.quantity < quantity) {
    return { success: false, itemId: item.definitionId, instanceId, quantityDestroyed: 0, effectPlayed: false, error: `Not enough items: have ${item.quantity}, want to destroy ${quantity}` };
  }

  item.quantity -= quantity;
  const actualDestroyed = quantity;

  if (item.quantity <= 0) {
    inventory.delete(instanceId);
  }

  return {
    success: true,
    itemId: item.definitionId,
    instanceId,
    quantityDestroyed: actualDestroyed,
    effectPlayed: false,
  };
}

/**
 * Destroy all items matching a definition ID.
 */
export function destroyAllOfType(
  inventory: Map<string, InventoryItem>,
  definitionId: string,
): DestroyResult {
  let totalDestroyed = 0;
  let lastInstanceId: string | null = null;

  for (const [instanceId, item] of inventory.entries()) {
    if (item.definitionId === definitionId) {
      totalDestroyed += item.quantity;
      lastInstanceId = instanceId;
      inventory.delete(instanceId);
    }
  }

  return {
    success: lastInstanceId !== null,
    itemId: definitionId,
    instanceId: lastInstanceId ?? '',
    quantityDestroyed: totalDestroyed,
    effectPlayed: false,
  };
}
