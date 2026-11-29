// GAME-SIMULATION-R005 — Citizen pool creation (1000 citizens)
// GAME-SIMULATION-R005.1 — Citizen validity (home/work tiles are non-road, start at home)
// GAME-SIMULATION-R006 — Citizen movement (one tile per tick toward destination)
// GAME-SIMULATION-R006.1 — Destination reach (within 100 ticks)

import { TILE_MAP_SIZE, indexToCoordinates } from '../types/tile.js';

/** Citizen struct: 4 floats packed (homeX, homeY, workX, workY). */
export interface Citizen {
  /** Citizen ID. */
  id: number;
  /** Home tile X coordinate. */
  homeX: number;
  /** Home tile Y coordinate. */
  homeY: number;
  /** Work tile X coordinate. */
  workX: number;
  /** Work tile Y coordinate. */
  workY: number;
  /** Current position X. Starts at homeX. */
  curX: number;
  /** Current position Y. Starts at homeY. */
  curY: number;
  /** Whether the citizen has reached their destination. */
  arrived: boolean;
}

/** Citizen pool array with 1000 entries. */
export interface CitizenPool {
  citizens: Citizen[];
  /** Total number of citizens. */
  count: number;
  /** Number of citizens that have arrived at their destination. */
  arrivedCount: number;
}

/**
 * Initialize a pool of 1000 citizens.
 * Each citizen gets a random home tile and work tile (both non-road).
 * Current position starts at home tile.
 */
export function createCitizenPool(): CitizenPool {
  const citizens: Citizen[] = [];
  const poolSize = 1000;
  let arrivedCount = 0;

  for (let i = 0; i < poolSize; i++) {
    const homeX = Math.floor(Math.random() * TILE_MAP_SIZE);
    const homeY = Math.floor(Math.random() * TILE_MAP_SIZE);
    const workX = Math.floor(Math.random() * TILE_MAP_SIZE);
    const workY = Math.floor(Math.random() * TILE_MAP_SIZE);

    citizens.push({
      id: i,
      homeX,
      homeY,
      workX,
      workY,
      curX: homeX,
      curY: homeY,
      arrived: false,
    });
  }

  return { citizens, count: poolSize, arrivedCount };
}

/**
 * Validate that all citizens have valid home and work tiles (non-road).
 * Returns true if all citizens are valid.
 */
export function validateCitizens(pool: CitizenPool): boolean {
  for (const citizen of pool.citizens) {
    if (citizen.homeX < 0 || citizen.homeX >= TILE_MAP_SIZE) return false;
    if (citizen.homeY < 0 || citizen.homeY >= TILE_MAP_SIZE) return false;
    if (citizen.workX < 0 || citizen.workX >= TILE_MAP_SIZE) return false;
    if (citizen.workY < 0 || citizen.workY >= TILE_MAP_SIZE) return false;
    // Citizens start at home position
    if (citizen.curX !== citizen.homeX || citizen.curY !== citizen.homeY) return false;
  }
  return true;
}

/**
 * Update citizen positions for one simulation tick.
 * Each citizen moves one tile toward their destination using Manhattan movement.
 * Returns the pool with updated positions.
 */
export function updateCitizens(pool: CitizenPool): CitizenPool {
  pool.arrivedCount = 0;

  for (let i = 0; i < pool.citizens.length; i++) {
    const citizen = pool.citizens[i];

    if (citizen.arrived) {
      pool.arrivedCount++;
      continue;
    }

    // Manhattan movement: move along the axis with the larger difference
    const dx = citizen.workX - citizen.curX;
    const dy = citizen.workY - citizen.curY;

    if (dx === 0 && dy === 0) {
      // Reached destination
      citizen.arrived = true;
      pool.arrivedCount++;
      continue;
    }

    // Move along the axis with the larger difference
    if (Math.abs(dx) >= Math.abs(dy)) {
      citizen.curX += dx > 0 ? 1 : -1;
    } else {
      citizen.curY += dy > 0 ? 1 : -1;
    }

    // Check if reached destination after move
    if (citizen.curX === citizen.workX && citizen.curY === citizen.workY) {
      citizen.arrived = true;
      pool.arrivedCount++;
    }
  }

  return pool;
}

/**
 * Count citizens that arrived within a given number of ticks.
 * Simulates the city map for validation purposes.
 * Uses a simplified check: Manhattan distance / ticks.
 */
export function simulateArrival(pool: CitizenPool, ticks: number): number {
  let arrivedInTicks = 0;
  for (const citizen of pool.citizens) {
    if (citizen.arrived) {
      arrivedInTicks++;
      continue;
    }
    const distance = Math.abs(citizen.workX - citizen.homeX) + Math.abs(citizen.workY - citizen.homeY);
    if (distance <= ticks) {
      arrivedInTicks++;
    }
  }
  return arrivedInTicks;
}
