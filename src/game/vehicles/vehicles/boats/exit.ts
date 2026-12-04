// CITY-AVATAR-R005
// Exit a boat vehicle.

import type { BoatState, InteractionResult, Vec3 } from '../types.js';

import { dcos, dsin } from '../../../../engine/arch/detmath'
/** Boat exit system. */
export class BoatExitSystem {
  /** Exit a boat (R003). The game allows the player to exit a boat vehicle. */
  exit(boatState: BoatState, playerPosition: Vec3): InteractionResult {
    if (boatState.passengerCount <= 0) {
      return { success: false, message: 'No passengers in boat' };
    }

    // Place player next to the boat.
    const exitAngle = boatState.rotation.yaw + Math.PI / 2;
    const exitOffset = 2;
    playerPosition.x = boatState.position.x + dcos(exitAngle) * exitOffset;
    playerPosition.y = boatState.position.y + dsin(exitAngle) * exitOffset;
    playerPosition.z = boatState.position.z; // Same water level.

    // Decrement passenger count.
    boatState.passengerCount -= 1;

    return {
      success: true,
      message: 'Exited boat',
      effect: { playerInVehicle: false },
    };
  }

  /** Check if a boat has passengers who can exit. */
  canExit(boatState: BoatState): boolean {
    return boatState.passengerCount > 0;
  }
}
