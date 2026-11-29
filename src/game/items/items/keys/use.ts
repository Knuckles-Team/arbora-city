// GAME-ITEMS-KEYS-R003 — Use a key to unlock a door
// spec: GAME-ITEMS-KEYS-R003

import { type InventoryItem, type KeyDefinition } from '../types.js';
import { checkKeyCompatibility } from './check.js';

export interface KeyUseResult {
  success: boolean;
  keyInstanceId: string;
  doorId: string;
  keyDestroyed: boolean;
  error?: string;
}

/**
 * Use a key to attempt unlocking a door.
 * Checks compatibility and handles durability/break-on-use.
 */
export function useKey(
  inventory: Map<string, InventoryItem>,
  keyInstanceId: string,
  doorId: string,
  keyDef: KeyDefinition,
  doorOpenState: boolean,
): KeyUseResult {
  const item = inventory.get(keyInstanceId);
  if (!item) {
    return { success: false, keyInstanceId, doorId, keyDestroyed: false, error: `Key instance ${keyInstanceId} not found` };
  }

  if (item.quantity <= 0) {
    return { success: false, keyInstanceId, doorId, keyDestroyed: false, error: `Key instance ${keyInstanceId} is empty` };
  }

  // Check if the door is already open
  if (doorOpenState) {
    return { success: false, keyInstanceId, doorId, keyDestroyed: false, error: `Door ${doorId} is already open` };
  }

  // Check compatibility
  const compatible = checkKeyCompatibility(item.definitionId, doorId, keyDef);
  if (!compatible) {
    return { success: false, keyInstanceId, doorId, keyDestroyed: false, error: `Key ${item.definitionId} is not compatible with door ${doorId}` };
  }

  // Use the key — unlock the door
  if (keyDef.breaksOnUse || (item.durability <= 0)) {
    // Key is consumed
    inventory.delete(keyInstanceId);
    return { success: true, keyInstanceId, doorId, keyDestroyed: true };
  }

  // Key survives but durability decreases
  item.durability -= 1;
  if (item.durability <= 0) {
    inventory.delete(keyInstanceId);
    return { success: true, keyInstanceId, doorId, keyDestroyed: true };
  }

  return { success: true, keyInstanceId, doorId, keyDestroyed: false };
}
