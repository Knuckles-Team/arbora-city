// CITY-DRIVING-R018.4
// Apply water resistance to slow the boat.

import type { BoatState } from '../types.js';

import { dexp, dlog } from '../../../../engine/arch/detmath'
/** Water resistance system. */
export class WaterResistanceSystem {
  /** Default water resistance factor at rest. */

  /** Simulate water resistance (R006). The game applies water resistance to slow the boat. */
  applyResistance(boatState: BoatState, deltaTime: number): void {
    // Higher water resistance means slower deceleration.
    const effectiveResistance = boatState.waterResistance;

    // Apply resistance to speed.
    if (boatState.speed > 0) {
      boatState.speed *= effectiveResistance;
      if (boatState.speed < 0.1) {
        boatState.speed = 0;
      }
    } else if (boatState.speed < 0) {
      boatState.speed *= effectiveResistance;
      if (boatState.speed > -0.1) {
        boatState.speed = 0;
      }
    }

    // Reduce steering angle over time (return to straight).
    boatState.steeringAngle *= dexp((deltaTime * 60) * dlog(0.9));

    // Reduce throttle level when not actively throttling.
    if (boatState.throttleInput === 0) {
      boatState.throttleLevel *= effectiveResistance;
      if (boatState.throttleLevel < 0.01) {
        boatState.throttleLevel = 0;
      }
    }
  }

  /** Calculate resistance factor based on speed. */
  calculateResistance(speed: number, baseResistance: number): number {
    // Higher speeds experience more resistance.
    const speedFactor = Math.min(speed / 50, 1); // Normalized speed factor.
    return baseResistance + speedFactor * 0.03;
  }
}
