// GAME-VEHICLES-HELI-R004
// Land a helicopter.

import type { HelicopterState, Vec3 } from '../../types.js';
import type { InteractionResult } from '../interfaces.js';

/** Helicopter landing system. */
export class HeliLandSystem {
  /** Land a helicopter (R004). The game allows the player to land a helicopter. */
  land(
    heliState: HelicopterState,
    terrainHeight: number,
    isFlat: boolean,
  ): InteractionResult {
    if (heliState.altitude < 1) {
      // Already at ground level, land.
      heliState.landed = true;
      heliState.takingOff = false;
      heliState.altitude = 0;
      heliState.speed = 0;
      return { success: true, message: 'Landed helicopter' };
    }

    if (!isFlat) {
      return { success: false, message: 'Cannot land on uneven terrain' };
    }

    // Descend toward landing.
    heliState.altitude -= 2;
    heliState.speed *= 0.5;

    if (heliState.altitude <= terrainHeight + 1) {
      heliState.altitude = terrainHeight;
      heliState.landed = true;
      heliState.takingOff = false;
      heliState.speed = 0;
      return { success: true, message: 'Landed helicopter' };
    }

    return { success: false, message: 'Descending...' };
  }

  /** Check if a landing position is valid. */
  isValidLandingSpot(
    position: Vec3,
    terrainHeight: number,
    obstacles: string[],
  ): boolean {
    if (obstacles.length > 0) return false;
    // Simple check: no obstacles within landing radius.
    return terrainHeight >= 0;
  }
}
