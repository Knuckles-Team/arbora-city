// GAME-MODES-KING-OF-HILL-R002 — Define a hill area for capture

import { type WorldPosition } from '../../types/mode';

export interface KOTHill {
  id: string;
  position: WorldPosition;
  radius: number;
  active: boolean;
}

const hills: KOTHill[] = [];

/**
 * Define a hill area for capture.
 * GAME-MODES-KING-OF-HILL-R002
 */
export function defineHill(position: WorldPosition, radius: number): KOTHill {
  const hill: KOTHill = {
    id: `hill-${hills.length}`,
    position: { ...position },
    radius,
    active: hills.length === 0,
  };
  hills.push(hill);
  return hill;
}

/**
 * Get all defined hills.
 */
export function getHills(): KOTHill[] {
  return hills;
}

/**
 * Get the active hill.
 */
export function getActiveHill(): KOTHill | null {
  return hills.find(h => h.active) ?? null;
}

/**
 * Check if a position is inside a hill.
 */
export function isInHill(position: WorldPosition): boolean {
  const activeHill = getActiveHill();
  if (!activeHill) return false;
  const dx = position.x - activeHill.position.x;
  const dz = position.z - activeHill.position.z;
  return Math.sqrt(dx * dx + dz * dz) <= activeHill.radius;
}

/**
 * Get a hill by ID.
 */
export function getHill(id: string): KOTHill | undefined {
  return hills.find(h => h.id === id);
}

/**
 * Clear all hills (for testing).
 */
export function clearHills(): void {
  hills.length = 0;
}
