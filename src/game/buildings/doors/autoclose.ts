// Automatically close doors after a timeout
// GAME-BUILDINGS-DOORS-R007

import { type DoorState } from '../types';

export interface AutoCloseOptions {
  defaultTimeout?: number;
  enabled: boolean;
}

/**
 * Enable auto-close for a door.
 */
export function enableAutoClose(
  door: DoorState,
  options?: AutoCloseOptions,
): DoorState {
  const timeout = options?.defaultTimeout ?? 3000;

  return {
    ...door,
    autoCloseEnabled: options?.enabled ?? true,
    autoCloseTimeout: timeout,
    autoCloseActive: true,
    autoCloseTimer: Date.now() + timeout,
  };
}

/**
 * Disable auto-close for a door.
 */
export function disableAutoClose(door: DoorState): DoorState {
  return {
    ...door,
    autoCloseEnabled: false,
    autoCloseActive: false,
    autoCloseTimer: 0,
  };
}

/**
 * Tick auto-close timers. Returns doors that need closing.
 */
export function tickAutoClose(
  doors: DoorState[],
): { toClose: string[]; updated: DoorState[] } {
  const toClose: string[] = [];
  const updated = doors.map((door) => {
    if (!door.autoCloseEnabled || !door.autoCloseActive) return door;
    if (!door.isOpen) return door;

    const timer = door.autoCloseTimer ?? 0;
    if (Date.now() >= timer) {
      toClose.push(door.id);
      return closeDoor(door);
    }

    return door;
  });

  return { toClose, updated };
}

function closeDoor(door: DoorState): DoorState {
  return {
    ...door,
    isOpen: false,
    closing: true,
    closeTrigger: 'timer',
    closedAt: Date.now(),
    autoCloseActive: false,
  };
}
