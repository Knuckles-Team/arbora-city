// GAME-MECHANICS-R003 — Police NPC spawn at player position

import type { Vector3 } from '../types/physics.js';

/** A single police NPC unit. */
export interface PoliceUnit {
  id: number;
  position: Vector3;
  active: boolean;
}

/**
 * Spawn police units based on the wanted level.
 * The count equals the wanted level. Each unit spawns at the player position. (R003)
 * Returns the array of new police units.
 */
export function spawnPolice(count: number, playerPos: Vector3): PoliceUnit[] {
  const units: PoliceUnit[] = [];
  for (let i = 0; i < count; i++) {
    units.push({
      id: Date.now() + i,
      position: { ...playerPos },
      active: true,
    });
  }
  return units;
}

/**
 * Update police positions — move them toward the player.
 * Simplified: each unit moves directly toward the target position.
 */
export function updatePoliceUnits(
  units: PoliceUnit[],
  targetPos: Vector3,
  speed: number,
): PoliceUnit[] {
  return units.map((unit) => {
    const dx = targetPos.x - unit.position.x;
    const dy = targetPos.y - unit.position.y;
    const dz = targetPos.z - unit.position.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist > 0.01) {
      const move = Math.min(speed, dist);
      return {
        ...unit,
        position: {
          x: unit.position.x + (dx / dist) * move,
          y: unit.position.y + (dy / dist) * move,
          z: unit.position.z + (dz / dist) * move,
        },
      };
    }
    return unit;
  });
}

/**
 * Deactivate a police unit.
 */
export function deactivatePoliceUnit(units: PoliceUnit[], id: number): PoliceUnit[] {
  return units.map((u) => (u.id === id ? { ...u, active: false } : u));
}

/**
 * Remove all inactive police units.
 */
export function cleanupPoliceUnits(units: PoliceUnit[]): PoliceUnit[] {
  return units.filter((u) => u.active);
}
