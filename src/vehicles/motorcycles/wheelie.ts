// GAME-VEHICLES-MOTO-R004
// Perform a wheelie on a motorcycle.

import type { MotorcycleState } from '../../types.js';
import type { MotoType } from './define.js';

/** Maximum wheelie angle in radians (45 degrees). */
const MAX_WHEELIE_ANGLE = Math.PI / 4;

/** Wheelie system for motorcycles. */
export class MotoWheelieSystem {
  /** Start a wheelie (R004). The game performs a wheelie on a motorcycle. */
  start(
    motoState: MotorcycleState,
    motoType: MotoType,
    throttleInput: number,
  ): boolean {
    if (motoState.wheelieActive) return false;
    if (throttleInput < 0.3) return false; // Need at least some throttle.
    if (Math.abs(motoState.speed) < 5) return false; // Need some speed.

    motoState.wheelieActive = true;
    motoState.wheelieProgress = 0;
    motoState.wheelieStability = motoType.wheelieStability;
    return true;
  }

  /** Update wheelie state (R004). Continuously manage wheelie during active execution. */
  update(
    motoState: MotorcycleState,
    motoType: MotoType,
    throttleInput: number,
    deltaTime: number,
  ): { success: boolean; message: string } {
    if (!motoState.wheelieActive) {
      return { success: false, message: 'No active wheelie' };
    }

    // Maintain wheelie with throttle.
    if (throttleInput > 0) {
      const progressRate = throttleInput * 2 * deltaTime;
      motoState.wheelieProgress = Math.min(1, motoState.wheelieProgress + progressRate);
    }

    // Update stability based on lean (wheelie progress acts as forward lean).
    motoState.leanAngle = motoState.wheelieProgress * MAX_WHEELIE_ANGLE;
    motoState.wheelieStability -= deltaTime * 0.1; // Stability decreases over time.

    // Check if wheelie ends.
    if (motoState.wheelieStability <= 0 || motoState.wheelieProgress >= 1) {
      // Wheelie ends — backflip risk if too high.
      motoState.wheelieActive = false;

      if (motoState.wheelieProgress >= 1 && throttleInput > 0.5) {
        // Backflip!
        motoState.flipped = true;
        return { success: false, message: 'Backflip! Vehicle flipped.' };
      }

      return { success: false, message: 'Wheelie ended' };
    }

    // Wheelie ended by player reducing throttle.
    if (throttleInput < 0.2) {
      motoState.wheelieActive = false;
      motoState.wheelieProgress = 0;
      motoState.leanAngle = 0;
      return { success: true, message: 'Wheelie cancelled' };
    }

    return { success: true, message: 'Wheelie ongoing' };
  }

  /** End a wheelie intentionally. */
  end(motoState: MotorcycleState): void {
    motoState.wheelieActive = false;
    motoState.wheelieProgress = 0;
    motoState.leanAngle = 0;
  }

  /** Check if a wheelie is currently active. */
  isActive(motoState: MotorcycleState): boolean {
    return motoState.wheelieActive;
  }

  /** Get current wheelie progress (0-1). */
  getProgress(motoState: MotorcycleState): number {
    return motoState.wheelieProgress;
  }
}
