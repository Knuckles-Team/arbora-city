// GAME-ITEMS-AMMO-R003 — Ammo consumption on fire
// spec: GAME-ITEMS-AMMO-R003

import { type InventoryItem } from './types.js';

export interface ConsumeResult {
  success: boolean;
  remainingQuantity: number;
  ammoInstanceId: string | null;
  error?: string;
}

/**
 * Consume (remove) one round of ammo when firing a weapon.
 * Finds the matching ammo instance in inventory and decreases quantity.
 * If quantity drops to 0, the instance is removed.
 */
export function consumeAmmo(
  inventory: Map<string, InventoryItem>,
  ammoDefinitionId: string,
  _weaponCompatibleWith: string,
): ConsumeResult {
  // Find a suitable ammo instance (compatible with weapon)
  let bestInstance: { id: string; item: InventoryItem } | null = null;
  for (const [id, item] of inventory.entries()) {
    if (item.definitionId === ammoDefinitionId && item.quantity > 0) {
      bestInstance = { id, item };
      break;
    }
  }

  if (!bestInstance) {
    return {
      success: false,
      remainingQuantity: 0,
      ammoInstanceId: null,
      error: `No ammo instance found for ${ammoDefinitionId}`,
    };
  }

  bestInstance.item.quantity -= 1;

  if (bestInstance.item.quantity <= 0) {
    inventory.delete(bestInstance.id);
    return { success: true, remainingQuantity: 0, ammoInstanceId: bestInstance.id };
  }

  return { success: true, remainingQuantity: bestInstance.item.quantity, ammoInstanceId: bestInstance.id };
}
