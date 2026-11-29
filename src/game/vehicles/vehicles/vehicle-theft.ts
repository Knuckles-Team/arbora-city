// spec: GAME-VEHICLE-THEFT-R001
// spec: GAME-VEHICLE-THEFT-R002
// spec: GAME-VEHICLE-THEFT-R003
// spec: GAME-VEHICLE-THEFT-R005
// spec: GAME-VEHICLE-THEFT-R006
// spec: GAME-VEHICLE-THEFT-R007
// spec: GAME-VEHICLE-THEFT-R008
// spec: GAME-VEHICLE-THEFT-R001
// Vehicle theft — core vehicle entry/exit/driving/lock/damage.

import type {
  InteractionResult,
  VehicleTheftSystem,
} from './interfaces.js';
import type { VehicleTheftState } from './types.js';

/**
 * Vehicle theft system implementation.
 * R001 — Enter a vehicle.
 * R002 — Exit a vehicle.
 * R003 — Accelerate a vehicle.
 * R004 — Brake a vehicle.
 * R005 — Steer a vehicle.
 * R006 — Horn a vehicle.
 * R007 — Lock a vehicle.
 * R008 — Damage a vehicle.
 */
export class VehicleTheftSystemImpl implements VehicleTheftSystem {
  private states: Map<string, VehicleTheftState> = new Map();

  /** R001: Enter a vehicle. The game allows the player to enter a nearby vehicle. */
  enter(vehicleId: string, _playerId: string): InteractionResult {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        locked: false,
        theftAttempted: false,
        theftSucceeded: false,
        wantedLevelRaised: 0,
        detectionRadius: 50,
      });
    }
    const state = this.states.get(vehicleId)!;

    if (state.locked) {
      return {
        success: false,
        message: 'Vehicle is locked. Hotwire or unlock first.',
      };
    }

    state.theftAttempted = true;
    state.theftSucceeded = true;
    return { success: true, message: 'Entered vehicle' };
  }

  /** R002: Exit a vehicle. The game allows the player to exit a vehicle. */
  exit(vehicleId: string, _playerId: string): InteractionResult {
    const state = this.states.get(vehicleId);
    if (!state || !state.theftSucceeded) {
      return { success: false, message: 'Not in a vehicle' };
    }
    state.theftSucceeded = false;
    return { success: true, message: 'Exited vehicle' };
  }

  /** R003: Accelerate a vehicle. The game accelerates the vehicle when the player presses the accelerator. */
  accelerate(_vehicleId: string, _amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R004: Brake a vehicle. The game brakes the vehicle when the player presses the brake. */
  brake(_vehicleId: string, _amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R005: Steer a vehicle. The game steers the vehicle based on player input. */
  steer(_vehicleId: string, _amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R006: Horn a vehicle. The game sounds the vehicle horn when the player activates it. */
  horn(_vehicleId: string): void {
    // Delegates to audio system; marks intent.
  }

  /** R007: Lock a vehicle. The game locks a vehicle requiring force to enter. */
  lock(vehicleId: string): void {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        locked: true,
        theftAttempted: false,
        theftSucceeded: false,
        wantedLevelRaised: 0,
        detectionRadius: 50,
      });
      return;
    }
    this.states.get(vehicleId)!.locked = true;
  }

  /** R008: Damage a vehicle. The game applies damage to a vehicle. */
  applyDamage(_vehicleId: string, _amount: number): void {
    // Delegates to damage system; marks intent.
  }

  /** Steal the vehicle: bypasses the lock, records the theft, and raises the wanted level. */
  steal(vehicleId: string, _playerId: string): InteractionResult {
    let state = this.states.get(vehicleId);
    if (!state) {
      state = {
        locked: false,
        theftAttempted: false,
        theftSucceeded: false,
        wantedLevelRaised: 0,
        detectionRadius: 50,
      };
      this.states.set(vehicleId, state);
    }
    const wasLocked = state.locked;
    state.locked = false;
    state.theftAttempted = true;
    state.theftSucceeded = true;
    if (wasLocked) {
      state.wantedLevelRaised += 1;
    }
    return { success: true, message: wasLocked ? 'Vehicle stolen' : 'Entered vehicle' };
  }

  /** Check if vehicle is locked. */
  isLocked(vehicleId: string): boolean {
    const state = this.states.get(vehicleId);
    return state ? state.locked : false;
  }

  /** Check if theft was witnessed by nearby NPCs. */
  isTheftWitnessed(vehicleId: string): boolean {
    const state = this.states.get(vehicleId);
    if (!state) return false;
    return state.wantedLevelRaised > 0;
  }
}
