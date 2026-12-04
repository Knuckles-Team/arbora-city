// CITY-AVATAR-R005
// Enter a helicopter vehicle.

import type { Vec3 } from '../types.js';
import type { HelicopterState, InteractionResult } from '../interfaces.js';
import type { HeliType } from './define.js';

/** Helicopter entry system. */
export class HeliEnterSystem {
  /** Enter a helicopter (R002). The game allows the player to enter a helicopter vehicle. */
  enter(
    playerPosition: Vec3,
    heliState: HelicopterState,
    _heliType: HeliType,
  ): InteractionResult {
    // Check distance.
    const distance = Math.sqrt(
      (playerPosition.x - heliState.position.x) * (playerPosition.x - heliState.position.x) +
      (playerPosition.y - heliState.position.y) * (playerPosition.y - heliState.position.y),
    );
    const enterRange = 8;

    if (distance > enterRange) {
      return { success: false, message: 'Too far to enter helicopter' };
    }

    // Helicopters must be landed or low altitude to enter.
    if (heliState.altitude > 3 && !heliState.landed) {
      return { success: false, message: 'Helicopter too high to enter' };
    }

    // Helicopters don't track passengers the same way.
    // The first person to enter becomes the pilot.
    heliState.takingOff = false;
    heliState.landed = false;

    return {
      success: true,
      message: 'Entered helicopter',
      effect: { playerInVehicle: true, pilotSeat: 0 },
    };
  }

  /** Check if a player can enter. */
  canEnter(
    playerPosition: Vec3,
    heliState: HelicopterState,
  ): boolean {
    const distance = Math.sqrt(
      (playerPosition.x - heliState.position.x) * (playerPosition.x - heliState.position.x) +
      (playerPosition.y - heliState.position.y) * (playerPosition.y - heliState.position.y),
    );
    if (distance > 8) return false;
    if (heliState.altitude > 3) return false;
    return true;
  }
}
