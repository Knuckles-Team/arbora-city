// Close a door after a player passes or on timer
// GAME-BUILDINGS-DOORS-R002

import { type DoorState } from '../types';

export interface CloseOptions {
  autoCloseAfter?: number;
  trigger?: 'player' | 'timer' | 'manual';
}

/**
 * Close a door after a player passes or on timer.
 * The game closes a door after a player passes or on timer.
 */
export function closeDoor(
  door: DoorState,
  options?: CloseOptions,
): DoorState {
  if (door.destroyed) return door;

  const trigger = options?.trigger ?? 'manual';

  return {
    ...door,
    isOpen: false,
    closing: true,
    closeTrigger: trigger,
    closedAt: Date.now(),
  };
}

/**
 * Auto-close a door after a timeout.
 */
export function scheduleAutoClose(
  door: DoorState,
  delay: number,
): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    autoCloseTimer: Date.now() + delay,
    autoCloseActive: true,
  };
}

/**
 * Check if auto-close should fire.
 */
export function checkAutoClose(door: DoorState): boolean {
  if (!door.autoCloseActive) return false;
  if (door.isOpen) return false;
  return Date.now() >= (door.autoCloseTimer ?? 0);
}

/**
 * Get time remaining before auto-close.
 */
export function getAutoCloseRemaining(door: DoorState): number {
  if (!door.autoCloseActive) return 0;
  const remaining = (door.autoCloseTimer ?? 0) - Date.now();
  return Math.max(0, remaining);
}
