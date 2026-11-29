// Place elevator shafts and elevator cars in buildings
// GAME-BUILDINGS-STAIRS-R002

import { Elevator, Vector3 } from '../types';

export interface ElevatorLayout {
  buildingId: string;
  position: Vector3;
  floors: number[];
  capacity?: number;
  speed?: number;
}

/**
 * Place elevators.
 * The game places elevator shafts and elevator cars in buildings.
 */
export function placeElevator(
  buildingId: string,
  layout: ElevatorLayout,
): Elevator {
  return {
    id: `elevator-${buildingId}-${Date.now()}`,
    buildingId,
    position: layout.position,
    currentFloor: 0,
    targetFloor: 0,
    moving: false,
    doorsOpen: false,
    capacity: layout.capacity ?? 8,
    currentOccupancy: 0,
    floors: layout.floors,
    speed: layout.speed ?? 1,
    active: true,
  };
}

/**
 * Get all elevators for a building.
 */
export function getBuildingElevators(
  elevators: Elevator[],
  buildingId: string,
): Elevator[] {
  return elevators.filter((e) => e.buildingId === buildingId);
}

/**
 * Check if an elevator can reach a floor.
 */
export function elevatorCanReachFloor(
  elevator: Elevator,
  floor: number,
): boolean {
  return elevator.floors.includes(floor) || elevator.floors.includes(elevator.currentFloor);
}
