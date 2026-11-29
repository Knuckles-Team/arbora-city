// Open a door when the player interacts with it
// GAME-BUILDINGS-DOORS-R001

import { type DoorState } from '../types';

export interface OpenOptions {
  playerId?: string;
  force?: boolean;
}

/**
 * Open a door when the player interacts with it.
 * The game opens a door when the player interacts with it.
 */
export function openDoor(
  door: DoorState,
  options?: OpenOptions,
): DoorState {
  if (door.destroyed) return door;
  if (door.jammed) return door;

  return {
    ...door,
    isOpen: true,
    locked: false,
    lastOpenedBy: options?.playerId ?? null,
    lastOpenedAt: Date.now(),
    opening: false,
    closing: false,
  };
}

/**
 * Check if a door can be opened.
 */
export function canOpenDoor(door: DoorState): boolean {
  if (door.destroyed) return false;
  if (door.jammed) return false;
  if (door.locked) return false;
  return true;
}

/**
 * Get the open progress (0-1 for animating open).
 */
export function getOpenProgress(door: DoorState): number {
  if (door.isOpen && !door.opening) return 1;
  if (door.opening) return Math.max(0, door.openProgress ?? 0);
  return 0;
}
