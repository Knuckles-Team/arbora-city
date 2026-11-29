// GAME-VEHICLES-BOATS-R007
// Spawn passenger NPCs in a boat.

import type { BoatState, VehiclePassenger } from '../types.js';
import type { BoatType } from './define.js';

/** Passenger management system for boats. */
/** Passenger limit used when the caller does not supply the boat type's capacity. */
const DEFAULT_BOAT_CAPACITY = 10;

export class BoatPassengerSystem {
  /** Spawn passengers in a boat (R007). The game spawns passenger NPCs in a boat. */
  spawnPassengers(boatState: BoatState, count: number, boatType: BoatType): BoatState {
    const actualCount = Math.min(count, boatType.capacity);
    boatState.passengerCount = Math.max(boatState.passengerCount, actualCount);
    return boatState;
  }

  /** Spawn a single passenger in the boat. */
  addPassenger(
    boatState: BoatState,
    _passenger: VehiclePassenger,
    capacity: number = DEFAULT_BOAT_CAPACITY,
  ): boolean {
    if (boatState.passengerCount >= capacity) {
      return false;
    }
    boatState.passengerCount += 1;
    return true;
  }

  /** Remove a passenger from the boat. */
  removePassenger(boatState: BoatState): boolean {
    if (boatState.passengerCount <= 0) {
      return false;
    }
    boatState.passengerCount -= 1;
    return true;
  }

  /** Get current passenger count. */
  getPassengerCount(boatState: BoatState): number {
    return boatState.passengerCount;
  }

  /** Check if boat is at capacity. */
  isFull(boatState: BoatState, boatType: BoatType): boolean {
    return boatState.passengerCount >= boatType.capacity;
  }

  /** Check if boat has any passengers. */
  hasPassengers(boatState: BoatState): boolean {
    return boatState.passengerCount > 0;
  }
}
