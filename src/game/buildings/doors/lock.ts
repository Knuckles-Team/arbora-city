// Lock a door requiring a key or code to open
// GAME-BUILDINGS-DOORS-R003

import { type DoorState } from '../types';

export interface LockOptions {
  keyRequired?: boolean;
  codeRequired?: boolean;
  code?: string;
}

/**
 * Lock a door requiring a key or code to open.
 * The game locks a door requiring a key or code to open.
 */
export function lockDoor(
  door: DoorState,
  options?: LockOptions,
): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    locked: true,
    keyRequired: options?.keyRequired ?? false,
    codeRequired: options?.codeRequired ?? false,
    requiredCode: options?.code ?? null,
    lockedBy: 'system',
    lockedAt: Date.now(),
  };
}

/**
 * Check if a door is locked.
 */
export function isDoorLocked(door: DoorState): boolean {
  return door.locked && !door.jammed;
}

/**
 * Check if a key matches the required key.
 */
export function hasValidKey(
  door: DoorState,
  keyId: string,
): boolean {
  if (!door.keyRequired) return true;
  return door.requiredKey === keyId;
}

/**
 * Check if a code matches the required code.
 */
export function hasValidCode(
  door: DoorState,
  code: string,
): boolean {
  if (!door.codeRequired) return true;
  if (!door.requiredCode) return true;
  return door.requiredCode === code;
}
