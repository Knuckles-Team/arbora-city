// GAME-VEHICLES-MOTO-R003
// Lean the motorcycle during turns.

import type { MotorcycleState } from '../../types.js';
import type { MotoType } from './define.js';

/** Maximum lean angle in radians (75 degrees). */
const MAX_LEAN_ANGLE = Math.PI * 0.416;

/** Motorcycle lean system. */
export class MotoLeanSystem {
  /** Lean the motorcycle (R003). The game leans the motorcycle during turns. */
  lean(
    motoState: MotorcycleState,
    motoType: MotoType,
    steerInput: number,
    speed: number,
    deltaTime: number,
  ): number {
    const absSpeed = Math.abs(speed);

    // Lean is proportional to steer input and speed.
    // At zero speed, minimal lean. At high speed, more lean for turns.
    const speedFactor = Math.min(absSpeed / motoType.maxSpeed, 1);
    const leanTarget = steerInput * MAX_LEAN_ANGLE * speedFactor * motoType.handling;

    // Smooth transition to lean angle.
    const leanSpeed = 15 * deltaTime;
    const currentLean = motoState.leanAngle;
    const newLean = currentLean + (leanTarget - currentLean) * leanSpeed;

    // Clamp to maximum lean angle.
    motoState.leanAngle = Math.max(-MAX_LEAN_ANGLE, Math.min(MAX_LEAN_ANGLE, newLean));

    return motoState.leanAngle;
  }

  /** Calculate flip risk based on lean angle and speed. */
  getFlipRisk(motoState: MotorcycleState, speed: number, motoType: MotoType): number {
    const leanFactor = Math.abs(motoState.leanAngle) / MAX_LEAN_ANGLE;
    const speedFactor = Math.abs(speed) / motoType.maxSpeed;

    // Flip risk increases with lean angle and speed.
    const risk = leanFactor * speedFactor * (1 - motoType.stability);

    return Math.min(1, risk);
  }

  /** Get the lean angle as a percentage. */
  getLeanPercentage(motoState: MotorcycleState): number {
    return Math.abs(motoState.leanAngle) / MAX_LEAN_ANGLE;
  }

  /** Straighten the motorcycle (counter-steering). */
  straighten(motoState: MotorcycleState, deltaTime: number): number {
    const straightenRate = 20 * deltaTime;
    motoState.leanAngle *= (1 - straightenRate);

    if (Math.abs(motoState.leanAngle) < 0.01) {
      motoState.leanAngle = 0;
    }

    return motoState.leanAngle;
  }
}
