// Unlock a locked door
// GAME-BUILDINGS-DOORS-R004

import { type DoorState } from '../types';

export interface UnlockOptions {
  keyId?: string;
  code?: string;
}

/**
 * Unlock a locked door.
 * The game unlocks a locked door.
 */
export function unlockDoor(
  door: DoorState,
  options?: UnlockOptions,
): DoorState {
  if (door.destroyed) return door;
  if (!door.locked) return door;

  // Verify key if required
  if (door.keyRequired && options?.keyId) {
    if (door.requiredKey !== options.keyId) return door;
  }

  // Verify code if required
  if (door.codeRequired && options?.code) {
    if (door.requiredCode !== options.code) return door;
  }

  return {
    ...door,
    locked: false,
    unlockedBy: 'system',
    unlockedAt: Date.now(),
    keyRequired: false,
    codeRequired: false,
    requiredCode: null,
    requiredKey: null,
  };
}

/**
 * Unlock a door regardless of key/code.
 */
export function forceUnlock(door: DoorState): DoorState {
  if (door.destroyed) return door;
  return {
    ...door,
    locked: false,
    unlockedBy: 'force',
    unlockedAt: Date.now(),
    keyRequired: false,
    codeRequired: false,
    requiredCode: null,
    requiredKey: null,
  };
}
