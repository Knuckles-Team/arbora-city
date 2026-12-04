// CITY-AVATAR-R005
// Enter a motorcycle vehicle.

import type { Vec3 } from '../types.js';
import type { InteractionResult } from '../interfaces.js';
import type { MotorcycleState } from '../types.js';
import type { MotoType } from './define.js';

/** Motorcycle entry system. */
export class MotoEnterSystem {
  /** Enter a motorcycle (R002). The game allows the player to enter a motorcycle. */
  enter(
    playerPosition: Vec3,
    motoState: MotorcycleState,
    _motoType: MotoType,
  ): InteractionResult {
    // Check distance.
    const distance = Math.sqrt(
      (playerPosition.x - motoState.position.x) * (playerPosition.x - motoState.position.x) +
      (playerPosition.y - motoState.position.y) * (playerPosition.y - motoState.position.y),
    );
    const enterRange = 4;

    if (distance > enterRange) {
      return { success: false, message: 'Too far to enter motorcycle' };
    }

    // Must be stopped or very slow to enter a motorcycle.
    if (Math.abs(motoState.speed) > 2) {
      return { success: false, message: 'Motorcycle must be stopped' };
    }

    return {
      success: true,
      message: 'Entered motorcycle',
      effect: { playerInVehicle: true },
    };
  }

  /** Check if player can enter the motorcycle. */
  canEnter(playerPosition: Vec3, motoState: MotorcycleState): boolean {
    const distance = Math.sqrt(
      (playerPosition.x - motoState.position.x) * (playerPosition.x - motoState.position.x) +
      (playerPosition.y - motoState.position.y) * (playerPosition.y - motoState.position.y),
    );
    if (distance > 4) return false;
    if (Math.abs(motoState.speed) > 2) return false;
    return true;
  }
}
