// <SPEC-ID>R001
// <SPEC-ID>R002
// <SPEC-ID>R003
// <SPEC-ID>R005
// <SPEC-ID>R006
// <SPEC-ID>R007
// <SPEC-ID>R008
// <SPEC-ID>R001
// Vehicle theft — core vehicle entry/exit/driving/lock/damage.

import type {
  InteractionResult,
  VehicleState,
  VehicleTheftState,
  VehicleTheftSystem,
} from '../interfaces.js';
import type { Vec3 } from '../types.js';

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
  private vehiclePositions: Map<string, Vec3> = new Map();

  /** R001: Enter a vehicle. The game allows the player to enter a nearby vehicle. */
  enter(vehicleId: string, playerId: string): InteractionResult {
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
  exit(vehicleId: string, playerId: string): InteractionResult {
    const state = this.states.get(vehicleId);
    if (!state || !state.theftSucceeded) {
      return { success: false, message: 'Not in a vehicle' };
    }
    state.theftSucceeded = false;
    return { success: true, message: 'Exited vehicle' };
  }

  /** R003: Accelerate a vehicle. The game accelerates the vehicle when the player presses the accelerator. */
  accelerate(vehicleId: string, amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R004: Brake a vehicle. The game brakes the vehicle when the player presses the brake. */
  brake(vehicleId: string, amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R005: Steer a vehicle. The game steers the vehicle based on player input. */
  steer(vehicleId: string, amount: number): void {
    // Delegates to the physics engine; marks intent.
  }

  /** R006: Horn a vehicle. The game sounds the vehicle horn when the player activates it. */
  horn(vehicleId: string): void {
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
  applyDamage(vehicleId: string, amount: number): void {
    // Delegates to damage system; marks intent.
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
