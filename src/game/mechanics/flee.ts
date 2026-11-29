// GAME-MECHANICS-R004 — Civilian flee: mark nearby civilians as fleeing
// GAME-MECHANICS-R004.1 — Flee timing: immediate state change within one tick

import type { Vector3 } from '../types/physics.js';

/** A civilian state entry. */
export interface CitizenState {
  id: number;
  position: Vector3;
  fleeing: boolean;
}

/**
 * Mark all civilians within a flee radius of the player as fleeing. (R004)
 * Returns updated citizen state array.
 */
export function spawnFlee(
  citizens: CitizenState[],
  playerPos: Vector3,
  radius: number = 50,
): CitizenState[] {
  return citizens.map((citizen) => {
    const dx = citizen.position.x - playerPos.x;
    const dz = citizen.position.z - playerPos.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist <= radius) {
      return { ...citizen, fleeing: true }; // R004.1: immediate change
    }
    return citizen;
  });
}

/**
 * Update fleeing citizens: move them away from the player.
 */
export function updateFleeingCitizens(
  citizens: CitizenState[],
  playerPos: Vector3,
  speed: number,
): CitizenState[] {
  return citizens.map((citizen) => {
    if (!citizen.fleeing) return citizen;

    const dx = citizen.position.x - playerPos.x;
    const dz = citizen.position.z - playerPos.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 0.01) {
      return {
        ...citizen,
        position: {
          ...citizen.position,
          x: citizen.position.x + (dx / dist) * speed,
          z: citizen.position.z + (dz / dist) * speed,
        },
      };
    }
    return citizen;
  });
}

/**
 * Check if a civilian is fleeing.
 */
export function isFleeing(citizen: CitizenState): boolean {
  return citizen.fleeing;
}

/**
 * Stop a citizen from fleeing.
 */
export function stopFlee(citizen: CitizenState): CitizenState {
  return { ...citizen, fleeing: false };
}
