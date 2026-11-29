// <SPEC-ID>R001
// <SPEC-ID>R002
// <SPEC-ID>R003
// Vehicle flip system — detect, recover, damage.

import type { FlipState as FlipStateInterface } from '../interfaces.js';

/**
 * Vehicle flip system implementation.
 * R001 — Detect vehicle flip.
 * R002 — Recover from flip.
 * R003 — Apply flip damage.
 */
export class VehicleFlipSystemImpl {
  private states: Map<string, FlipState> = new Map();

  /** R001: Detect vehicle flip. The game detects a vehicle is flipped. */
  detect(rotationRoll: number): boolean {
    // If roll is approximately 180 degrees (PI radians), vehicle is flipped.
    const normalizedRoll = ((rotationRoll % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return normalizedRoll > Math.PI * 0.6 && normalizedRoll < Math.PI * 1.4;
  }

  /** R002: Recover from flip. The game allows the player to recover from a flip. */
  startRecovery(vehicleId: string): void {
    const state = this.ensureState(vehicleId);
    state.recovering = true;
    state.recoveryProgress = 0;
  }

  /** R003: Apply flip damage. The game applies damage when a vehicle flips. */
  applyDamage(vehicleId: string, amount: number): void {
    const state = this.ensureState(vehicleId);
    state.flipDamage += amount;
  }

  /** Update flip recovery over time. Returns true if recovery completed. */
  updateRecovery(vehicleId: string, delta: number): boolean {
    const state = this.ensureState(vehicleId);
    if (!state.recovering) return false;

    // Recovery takes 2 seconds at rate 0.5/s.
    state.recoveryProgress += 0.5 * delta;
    if (state.recoveryProgress >= 1) {
      state.isFlipped = false;
      state.recovering = false;
      state.recoveryProgress = 0;
      return true;
    }
    return false;
  }

  /** Check if a vehicle is flipped. */
  isFlipped(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    return state.isFlipped;
  }

  private ensureState(vehicleId: string): FlipState {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        isFlipped: false,
        flipDuration: 0,
        flipDamage: 0,
        recoveryProgress: 0,
        recovering: false,
      });
    }
    return this.states.get(vehicleId)!;
  }
}

interface FlipState {
  isFlipped: boolean;
  flipDuration: number;
  flipDamage: number;
  recoveryProgress: number;
  recovering: boolean;
}
