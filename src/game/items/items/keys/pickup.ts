// GAME-ITEMS-KEYS-R002 — Pick up a key
// spec: GAME-ITEMS-KEYS-R002

import { type InventoryItem, type KeyDefinition } from '../types.js';

export interface KeyPickupResult {
  success: boolean;
  keyId: string;
  instanceId: string;
  error?: string;
}

/**
 * Pick up a key and add it to the player's inventory.
 * Keys are single-use items that open specific doors.
 */
export function pickupKey(
  inventory: Map<string, InventoryItem>,
  keyDefinitionId: string,
  keyDef: KeyDefinition,
): KeyPickupResult {
  // Check if player already has this key
  for (const item of inventory.values()) {
    if (item.definitionId === keyDefinitionId) {
      return { success: false, keyId: keyDefinitionId, instanceId: item.instanceId, error: 'Already have this key' };
    }
  }

  const instanceId = `key_${keyDefinitionId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const item: InventoryItem = {
    instanceId,
    definitionId: keyDefinitionId,
    quantity: 1,
    durability: keyDef.durability,
    customData: { doorIds: keyDef.doorIds, isMasterKey: keyDef.isMasterKey, breaksOnUse: keyDef.breaksOnUse },
    equipped: false,
    slotType: 'key',
  };

  inventory.set(instanceId, item);
  return { success: true, keyId: keyDefinitionId, instanceId };
}

/** Check if player has a specific key. */
export function hasKey(inventory: Map<string, InventoryItem>, keyDefinitionId: string): boolean {
  for (const item of inventory.values()) {
    if (item.definitionId === keyDefinitionId && item.quantity > 0) {
      return true;
    }
  }
  return false;
}

/** Check if player has any key (shortcut). */
export function hasAnyKey(inventory: Map<string, InventoryItem>): boolean {
  for (const item of inventory.values()) {
    if (item.slotType === 'key' && item.quantity > 0) {
      return true;
    }
  }
  return false;
}

/** Get all keys currently in inventory. */
export function listKeys(inventory: Map<string, InventoryItem>): Array<{ instanceId: string; definitionId: string; durability: number }> {
  const keys: Array<{ instanceId: string; definitionId: string; durability: number }> = [];
  for (const item of inventory.values()) {
    if (item.slotType === 'key' && item.quantity > 0) {
      keys.push({ instanceId: item.instanceId, definitionId: item.definitionId, durability: item.durability });
    }
  }
  return keys;
}
