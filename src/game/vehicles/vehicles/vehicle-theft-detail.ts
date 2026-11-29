// spec: GAME-VEHICLE-THEFT-DETAIL-R001
// spec: GAME-VEHICLE-THEFT-DETAIL-R002
// spec: GAME-VEHICLE-THEFT-DETAIL-R003
// spec: GAME-VEHICLE-THEFT-DETAIL-R004
// spec: GAME-VEHICLE-THEFT-DETAIL-R005
// Vehicle theft detail — animation, success chance, detection, wanted level.

import type {
  InteractionResult,
  VehicleTheftDetailSystem,
} from './interfaces.js';

/**
 * Vehicle theft detail system implementation.
 * R001 — Attempt vehicle theft.
 * R002 — Play theft animation.
 * R003 — Calculate theft success.
 * R004 — Detect theft attempt.
 * R005 — Raise wanted level.
 */
export class VehicleTheftDetailSystemImpl implements VehicleTheftDetailSystem {
  private theftStates: Map<string, TheftsState> = new Map();

  /** R001: Attempt vehicle theft. The game attempts to steal a vehicle. */
  attemptTheft(vehicleId: string, _playerId: string): InteractionResult {
    const state = this.ensureState(vehicleId);
    state.attempting = true;
    state.animationPlaying = false;
    state.detected = false;
    return { success: true, message: 'Theft attempt started' };
  }

  /** R002: Play theft animation. The game plays a theft animation on the vehicle. */
  playTheftAnimation(vehicleId: string): void {
    const state = this.ensureState(vehicleId);
    state.animationPlaying = true;
    state.animationProgress = 0;
  }

  /** R003: Calculate theft success. The game calculates the success chance for theft. */
  calculateSuccessChance(
    _vehicleId: string,
    _playerId: string,
  ): number {

    // Base 30% chance, modified by factors.
    let chance = 0.3;

    // Player skill bonus (default 0).
    // In a real implementation this would read from the player profile.
    const skillBonus = 0;
    chance += skillBonus * 0.05;

    // Security level penalty (default 0).
    const securityLevel = 0;
    chance -= securityLevel * 0.1;

    return Math.max(0, Math.min(1, chance));
  }

  /** R004: Detect theft attempt. The game detects a nearby NPC witnessing theft. */
  detectTheft(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    state.detected = true;

    // In a real implementation this would scan nearby NPCs
    // within detectionRadius.
    return state.detected;
  }

  /** R005: Raise wanted level. The game raises wanted level when theft is witnessed. */
  raiseWantedLevel(vehicleId: string, amount: number): void {
    const state = this.ensureState(vehicleId);
    state.wantedLevelRaised += amount;
  }

  /** Internal helper to ensure a theft state exists. */
  private ensureState(vehicleId: string): TheftsState {
    if (!this.theftStates.has(vehicleId)) {
      this.theftStates.set(vehicleId, {
        attempting: false,
        animationPlaying: false,
        animationProgress: 0,
        detected: false,
        wantedLevelRaised: 0,
        successChance: 0,
      });
    }
    return this.theftStates.get(vehicleId)!;
  }
}

interface TheftsState {
  attempting: boolean;
  animationPlaying: boolean;
  animationProgress: number;
  detected: boolean;
  wantedLevelRaised: number;
  successChance: number;
}
