// Jam a door so it cannot be opened
// GAME-BUILDINGS-DOORS-R005

import { type DoorState } from '../types';

/**
 * Jam a door so it cannot be opened.
 * The game jams a door so it cannot be opened.
 */
export function jamDoor(door: DoorState): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    jammed: true,
    jammedAt: Date.now(),
    locked: true,
    autoCloseActive: false,
  };
}

/**
 * Unjam a door.
 */
export function unjamDoor(door: DoorState): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    jammed: false,
    jammedAt: 0,
  };
}

/**
 * Check if a door is jammed.
 */
export function isDoorJammed(door: DoorState): boolean {
  return door.jammed;
}

/**
 * Get the jam status.
 */
export function getJamStatus(door: DoorState): string {
  if (door.destroyed) return 'destroyed';
  if (door.jammed) return 'jammed';
  return 'functional';
}
