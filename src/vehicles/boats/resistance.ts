// GAME-VEHICLES-BOATS-R006
// Apply water resistance to slow the boat.

import type { BoatState } from '../../types.js';

/** Water resistance system. */
export class WaterResistanceSystem {
  /** Default water resistance factor at rest. */
  private readonly baseResistance = 0.95;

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
    boatState.steeringAngle *= Math.pow(0.9, deltaTime * 60);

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
