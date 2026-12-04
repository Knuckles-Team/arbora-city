// CITY-DRIVING-R018.3
// Control boat throttle with forward and backward.

import type { BoatState, Vec3 } from '../types.js';
import type { BoatType } from './define.js';

import { dcos, dsin } from '../../../../engine/arch/detmath'
/** Boat throttle system. */
export class BoatThrottleSystem {
  /** Control boat throttle (R005). The game controls boat engine throttle with forward and backward. */
  updateThrottle(
    boatState: BoatState,
    throttleInput: number,
    boatType: BoatType,
    deltaTime: number,
  ): Vec3 {
    const clampedThrottle = Math.max(-1, Math.min(1, throttleInput));
    boatState.throttleInput = clampedThrottle;
    boatState.throttleLevel = Math.abs(clampedThrottle);

    // Accelerate or decelerate based on throttle.
    const acceleration = boatType.enginePower * clampedThrottle * deltaTime;

    // Update speed with water resistance.
    let newSpeed = boatState.speed + acceleration;

    // Water resistance naturally slows the boat.
    const resistanceEffect = boatState.speed * (1 - boatState.waterResistance) * deltaTime;
    if (newSpeed > 0) {
      newSpeed -= resistanceEffect;
    }

    // Clamp speed.
    newSpeed = Math.max(-boatType.maxSpeed * 0.3, Math.min(boatType.maxSpeed, newSpeed));

    boatState.speed = newSpeed;

    // Return velocity vector based on heading.
    const heading = boatState.rotation.yaw;
    return {
      x: dcos(heading) * newSpeed,
      y: dsin(heading) * newSpeed,
      z: 0,
    };
  }

  /** Get the current throttle level. */
  getThrottleLevel(boatState: BoatState): number {
    return boatState.throttleLevel;
  }
}
