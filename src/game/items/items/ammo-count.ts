// GAME-ITEMS-AMMO-R004 — Check ammo count
// spec: GAME-ITEMS-AMMO-R004

import { type InventoryItem } from './types.js';

export interface AmmoCountResult {
  ammoDefinitionId: string;
  totalQuantity: number;
  stacks: Array<{ instanceId: string; quantity: number }>;
}

/**
 * Return the current ammo count for a type.
 * Sums up quantity across all inventory stacks of the given definition.
 */
export function getAmmoCount(
  inventory: Map<string, InventoryItem>,
  ammoDefinitionId: string,
): AmmoCountResult {
  const stacks: Array<{ instanceId: string; quantity: number }> = [];
  let totalQuantity = 0;

  for (const [instanceId, item] of inventory.entries()) {
    if (item.definitionId === ammoDefinitionId && item.quantity > 0) {
      stacks.push({ instanceId, quantity: item.quantity });
      totalQuantity += item.quantity;
    }
  }

  return {
    ammoDefinitionId,
    totalQuantity,
    stacks,
  };
}

/** Check if the player has at least `minimum` rounds of the given ammo. */
export function hasEnoughAmmo(
  inventory: Map<string, InventoryItem>,
  ammoDefinitionId: string,
  minimum: number,
): boolean {
  return getAmmoCount(inventory, ammoDefinitionId).totalQuantity >= minimum;
}
