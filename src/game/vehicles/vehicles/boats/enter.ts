// CITY-AVATAR-R005
// Enter a boat vehicle.

import type { Vec3 } from '../types.js';
import type { BoatState, InteractionResult } from '../interfaces.js';
import type { BoatType } from './define.js';

/** Boat entry system. */
export class BoatEnterSystem {
  /** Enter a boat (R002). The game allows the player to enter a boat vehicle. */
  enter(
    playerPosition: Vec3,
    boatState: BoatState,
    boatType: BoatType,
  ): InteractionResult {
    // Check if player is close enough to enter.
    const distance = Math.sqrt(
      (playerPosition.x - boatState.position.x) * (playerPosition.x - boatState.position.x) +
      (playerPosition.y - boatState.position.y) * (playerPosition.y - boatState.position.y),
    );
    const enterRange = 5; // units

    if (distance > enterRange) {
      return { success: false, message: 'Too far to enter boat' };
    }

    // Check if boat has capacity.
    if (boatState.passengerCount >= boatType.capacity) {
      return { success: false, message: 'Boat is full' };
    }

    // Enter the boat.
    boatState.passengerCount += 1;
    boatState.onWater = true;
    boatState.onLand = false;
    boatState.airborne = false;

    return {
      success: true,
      message: 'Entered boat',
      effect: { playerInVehicle: true },
    };
  }

  /** Check if a player can enter the boat from a given position. */
  canEnter(playerPosition: Vec3, boatState: BoatState, boatType: BoatType): boolean {
    const distance = Math.sqrt(
      (playerPosition.x - boatState.position.x) * (playerPosition.x - boatState.position.x) +
      (playerPosition.y - boatState.position.y) * (playerPosition.y - boatState.position.y),
    );
    if (distance > 5) return false;
    if (boatState.passengerCount >= boatType.capacity) return false;
    if (boatState.flipped) return false;
    return true;
  }
}
