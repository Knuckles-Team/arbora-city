// GAME-VEHICLES-HELI-R005
// Rotate a helicopter based on input.

import type { HelicopterState, Rotation } from '../../types.js';

/** Maximum rotation rate for helicopter yaw. */
const MAX_YAW_RATE = Math.PI / 2;

/** Maximum pitch/roll for helicopter. */
const MAX_PITCH = Math.PI / 12;
const MAX_ROLL = Math.PI / 8;

/** Helicopter rotation system. */
export class HeliRotateSystem {
  /** Rotate a helicopter (R005). The game rotates the helicopter based on input. */
  rotate(
    heliState: HelicopterState,
    steerInput: number,
    throttleInput: number,
    deltaTime: number,
  ): Rotation {
    // Yaw rotation (turn left/right).
    const yawRate = steerInput * MAX_YAW_RATE * deltaTime;
    const newRotation: Rotation = {
      ...heliState.rotation,
      yaw: heliState.rotation.yaw + yawRate,
    };

    // Pitch and roll based on throttle and movement.
    const throttleFactor = Math.abs(throttleInput);
    newRotation.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, steerInput * MAX_PITCH * 0.5));
    newRotation.roll = Math.max(-MAX_ROLL, Math.min(MAX_ROLL, steerInput * MAX_ROLL * 0.3));

    // Clamp yaw.
    newRotation.yaw = ((newRotation.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

    return newRotation;
  }

  /** Smoothly rotate helicopter toward a target heading. */
  rotateToward(
    heliState: HelicopterState,
    targetYaw: number,
    rotationSpeed: number,
    deltaTime: number,
  ): Rotation {
    let yawDiff = targetYaw - heliState.rotation.yaw;
    // Normalize angle difference.
    while (yawDiff > Math.PI) yawDiff -= 2 * Math.PI;
    while (yawDiff < -Math.PI) yawDiff += 2 * Math.PI;

    const maxDelta = rotationSpeed * deltaTime;
    const yawChange = Math.max(-maxDelta, Math.min(maxDelta, yawDiff));

    return {
      ...heliState.rotation,
      yaw: heliState.rotation.yaw + yawChange,
    };
  }
}
