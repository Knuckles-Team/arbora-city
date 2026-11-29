// Call an elevator to the current floor
// GAME-BUILDINGS-STAIRS-R005

import { type Elevator } from '../types';

export interface CallResult {
  success: boolean;
  elevatorId: string;
  destinationFloor: number;
  estimatedWait: number;
}

/**
 * Call an elevator.
 * The game calls an elevator to the current floor.
 */
export function callElevator(
  elevators: Elevator[],
  currentFloor: number,
  direction: 'up' | 'down',
): CallResult {
  // Find the best elevator to call
  let bestElevator: Elevator | null = null;
  let bestDistance = Infinity;

  for (const elevator of elevators) {
    if (!elevator.active) continue;

    const distance = Math.abs(elevator.currentFloor - currentFloor);

    if (direction === 'up') {
      if (elevator.currentFloor <= currentFloor && distance < bestDistance) {
        bestDistance = distance;
        bestElevator = elevator;
      }
    } else {
      if (elevator.currentFloor >= currentFloor && distance < bestDistance) {
        bestDistance = distance;
        bestElevator = elevator;
      }
    }
  }

  // If no elevator is moving toward us, use the nearest one
  if (!bestElevator) {
    bestElevator = elevators.reduce((best: Elevator, current: Elevator) => {
      if (!current.active) return best;
      const dist = Math.abs(current.currentFloor - currentFloor);
      return dist < bestDistance ? current : best;
    }, elevators[0]);
  }

  if (!bestElevator) {
    return { success: false, elevatorId: '', destinationFloor: currentFloor, estimatedWait: 0 };
  }

  // Set the elevator's target floor
  bestElevator.targetFloor = currentFloor;
  bestElevator.moving = true;

  const estimatedWait = bestDistance * 1000 / (bestElevator.speed ?? 1);

  return {
    success: true,
    elevatorId: bestElevator.id,
    destinationFloor: currentFloor,
    estimatedWait,
  };
}
