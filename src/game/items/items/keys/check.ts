// GAME-ITEMS-KEYS-R005 — Check key compatibility
// spec: GAME-ITEMS-KEYS-R005

import { type KeyDefinition } from '../types.js';

/**
 * Check if a key can open a specific door.
 * A key is compatible if the door ID is in its doorIds list,
 * or if it is a master key.
 */
export function checkKeyCompatibility(
  _keyDefinitionId: string,
  doorId: string,
  keyDef: KeyDefinition,
): boolean {
  if (keyDef.isMasterKey) {
    return true;
  }
  return keyDef.doorIds.includes(doorId);
}

/**
 * Check if a key can open any door in the given list.
 */
export function canOpenAny(keyDef: KeyDefinition, doorIds: string[]): boolean {
  if (keyDef.isMasterKey) return true;
  return doorIds.some(doorId => keyDef.doorIds.includes(doorId));
}

/**
 * Get all doors a key can open.
 */
export function getOpenableDoors(keyDef: KeyDefinition, allDoors: string[]): string[] {
  if (keyDef.isMasterKey) return allDoors;
  return allDoors.filter(doorId => keyDef.doorIds.includes(doorId));
}
