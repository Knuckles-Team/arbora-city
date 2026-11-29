// Allow the player to ride an elevator between floors
// GAME-BUILDINGS-STAIRS-R004

import { type Elevator, type Vector3 } from '../types';

export interface ElevatorRideResult {
  success: boolean;
  fromFloor: number;
  toFloor: number;
  position: Vector3;
  duration: number;
}

/**
 * Ride an elevator.
 * The game allows the player to ride an elevator between floors.
 */
export function rideElevator(
  elevator: Elevator,
  targetFloor: number,
  playerPosition: Vector3,
): ElevatorRideResult {
  if (!elevator.active) {
    return { success: false, fromFloor: 0, toFloor: 0, position: playerPosition, duration: 0 };
  }

  if (!elevator.floors.includes(targetFloor)) {
    return { success: false, fromFloor: elevator.currentFloor, toFloor: 0, position: playerPosition, duration: 0 };
  }

  const floorsApart = Math.abs(targetFloor - elevator.currentFloor);
  const duration = floorsApart * 1000 / (elevator.speed ?? 1);

  // Update elevator state
  elevator.currentFloor = targetFloor;
  elevator.targetFloor = targetFloor;
  elevator.moving = true;
  elevator.doorsOpen = false;

  return {
    success: true,
    fromFloor: elevator.currentFloor,
    toFloor: targetFloor,
    position: { ...playerPosition, y: targetFloor * 3 },
    duration,
  };
}
