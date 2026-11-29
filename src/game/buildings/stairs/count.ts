// Return the number of floors in a building
// GAME-BUILDINGS-STAIRS-R006

import { type Staircase, type Elevator } from '../types';

/**
 * Count building floors.
 * The game returns the number of floors in a building.
 */
export function countBuildingFloors(
  staircases: Staircase[],
  elevators: Elevator[],
  buildingId: string,
): number {
  const floors = new Set<number>();

  // Collect floors from staircases
  for (const staircase of staircases) {
    if (staircase.buildingId === buildingId) {
      floors.add(staircase.fromFloor);
      floors.add(staircase.toFloor);
    }
  }

  // Collect floors from elevators
  for (const elevator of elevators) {
    if (elevator.buildingId === buildingId) {
      for (const floor of elevator.floors) {
        floors.add(floor);
      }
    }
  }

  return floors.size;
}

/**
 * Get all floors in a building.
 */
export function getBuildingFloors(
  staircases: Staircase[],
  elevators: Elevator[],
  buildingId: string,
): number[] {
  const floors = new Set<number>();

  for (const staircase of staircases) {
    if (staircase.buildingId === buildingId) {
      floors.add(staircase.fromFloor);
      floors.add(staircase.toFloor);
    }
  }

  for (const elevator of elevators) {
    if (elevator.buildingId === buildingId) {
      for (const floor of elevator.floors) {
        floors.add(floor);
      }
    }
  }

  return Array.from(floors).sort((a, b) => a - b);
}
