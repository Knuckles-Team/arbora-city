// GAME-ITEMS-AMMO-R002 — Ammo pickup
// spec: GAME-ITEMS-AMMO-R002

import { InventoryItem, AmmoDefinition } from './types.js';
import { getAmmoDefinition, isAmmoCompatible } from './ammo.js';

/**
 * Pickup ammo and add it to the player's inventory.
 * If the ammo type already exists in inventory as a stackable item,
 * the quantity is increased (up to stackSize). Otherwise a new stack is created.
 */
export interface PickupResult {
  success: boolean;
  addedQuantity: number;
  inventoryItem?: InventoryItem;
  notCompatible?: boolean;
}

/**
 * @param inventory — mutable inventory map from instanceId to InventoryItem.
 * @param ammoId — the ammo type ID to pick up.
 * @param quantity — how many rounds to pick up.
 * @param weaponFilter — optional weapon ID to restrict pickup to compatible types.
 */
export function pickupAmmo(
  inventory: Map<string, InventoryItem>,
  ammoId: string,
  quantity: number,
  weaponFilter?: string,
): PickupResult {
  if (quantity <= 0) {
    return { success: false, addedQuantity: 0 };
  }

  const ammoDef = getAmmoDefinition(ammoId);
  if (!ammoDef) {
    return { success: false, addedQuantity: 0 };
  }

  // Check weapon compatibility if a filter is provided
  if (weaponFilter && !isAmmoCompatible(ammoId, weaponFilter)) {
    return { success: false, addedQuantity: 0, notCompatible: true };
  }

  // Try to stack with existing ammo of the same type
  for (const item of inventory.values()) {
    if (item.definitionId === ammoId && item.quantity < ammoDef.stackSize) {
      const spaceLeft = ammoDef.stackSize - item.quantity;
      const toAdd = Math.min(spaceLeft, quantity);
      item.quantity += toAdd;
      return { success: true, addedQuantity: toAdd, inventoryItem: item };
    }
  }

  // Create a new stack
  const instanceId = `ammo_${ammoId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newItem: InventoryItem = {
    instanceId,
    definitionId: ammoId,
    quantity: Math.min(quantity, ammoDef.stackSize),
    durability: 0,
    customData: { ammoType: ammoDef.ammoType, damagePerShot: ammoDef.damagePerShot },
    equipped: false,
    slotType: null,
  };
  inventory.set(instanceId, newItem);

  const leftover = quantity - newItem.quantity;
  return {
    success: leftover === 0,
    addedQuantity: newItem.quantity,
    inventoryItem: newItem,
  };
}
