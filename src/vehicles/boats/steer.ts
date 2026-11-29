// GAME-VEHICLES-BOATS-R004
// Steer a boat based on input direction.

import type { BoatState, Rotation, VehicleInput, Vec3 } from '../../types.js';

/** Maximum steering angle in radians. */
const MAX_STEER_ANGLE = Math.PI / 6; // 30 degrees.

/** Boat steering system. */
export class BoatSteerSystem {
  /** Steer a boat (R004). The game steers a boat based on input direction. */
  steer(
    boatState: BoatState,
    input: VehicleInput,
    deltaTime: number,
  ): Rotation {
    // Boat steering is less responsive than land vehicles.
    const steeringFactor = boatState.waterResistance * 0.7;

    // Calculate steering angle from input.
    const steerAngle = input.steer * MAX_STEER_ANGLE * steeringFactor;
    boatState.steeringAngle = steerAngle;

    // Apply rotation change.
    const turnRate = steerAngle * input.throttle * deltaTime;
    const newRotation: Rotation = {
      ...boatState.rotation,
      yaw: boatState.rotation.yaw + turnRate,
    };

    // Clamp yaw to 0..2PI.
    newRotation.yaw = ((newRotation.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

    return newRotation;
  }

  /** Get current steering angle for the boat. */
  getSteeringAngle(boatState: BoatState): number {
    return boatState.steeringAngle;
  }
}
