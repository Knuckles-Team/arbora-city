// Destroy a door through explosion or force
// GAME-BUILDINGS-DOORS-R006

import { type DoorState } from '../types';

export interface DestroyOptions {
  cause?: 'explosion' | 'force' | 'melee' | 'ranged';
  damageAmount?: number;
}

/**
 * Destroy a door through explosion or force.
 * The game destroys a door through explosion or force.
 */
export function destroyDoor(
  door: DoorState,
  options?: DestroyOptions,
): DoorState {
  const { damageAmount = 100 } = options ?? {};

  const newHealth = Math.max(0, (door.health ?? 100) - damageAmount);

  if (newHealth <= 0) {
    return {
      ...door,
      health: 0,
      destroyed: true,
      destroyedAt: Date.now(),
      destroyCause: options?.cause ?? 'force',
      isOpen: false,
      locked: false,
      jammed: false,
      autoCloseActive: false,
    };
  }

  return {
    ...door,
    health: newHealth,
    damaged: true,
    damageCount: (door.damageCount ?? 0) + 1,
  };
}

/**
 * Check if a door can still be interacted with.
 */
export function canInteractWithDoor(door: DoorState): boolean {
  return !door.destroyed && !door.jammed;
}

/**
 * Get the damage level description.
 */
export function getDamageLevel(door: DoorState): string {
  const health = door.health ?? 100;
  if (health > 75) return 'intact';
  if (health > 50) return 'damaged';
  if (health > 15) return 'heavily damaged';
  return 'critical';
}
