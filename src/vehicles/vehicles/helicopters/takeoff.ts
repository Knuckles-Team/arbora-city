// GAME-VEHICLES-HELI-R003
// Take off a helicopter.

import type { HelicopterState, Rotation } from '../../types.js';
import type { HeliType } from './define.js';

/** Maximum takeoff rotation rate. */
const MAX_CLIMB_RATE = 2;

/** Helicopter takeoff system. */
export class HeliTakeoffSystem {
  /** Take off a helicopter (R003). The game allows the player to take off in a helicopter. */
  takeoff(
    heliState: HelicopterState,
    heliType: HeliType,
    deltaTime: number,
  ): { newState: HelicopterState; rotation: Rotation } {
    if (heliState.landed) {
      // Begin takeoff sequence.
      heliState.landed = false;
      heliState.takingOff = true;
    }

    if (heliState.takingOff) {
      // Climb at a controlled rate.
      const climbRate = Math.min(heliType.climbRate, MAX_CLIMB_RATE) * deltaTime;
      heliState.altitude += climbRate;

      if (heliState.altitude >= 5) {
        heliState.takingOff = false;
      }
    }

    return {
      newState: heliState,
      rotation: heliState.rotation,
    };
  }

  /** Check if helicopter is ready for takeoff. */
  isReadyForTakeoff(heliState: HelicopterState): boolean {
    return heliState.landed || heliState.altitude < 2;
  }

  /** Get current altitude. */
  getAltitude(heliState: HelicopterState): number {
    return heliState.altitude;
  }
}
