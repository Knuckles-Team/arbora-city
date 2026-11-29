// spec: GAME-VEHICLE-ENGINE-R001
// spec: GAME-VEHICLE-ENGINE-R002
// spec: GAME-VEHICLE-ENGINE-R003
// Vehicle engine system — health, power reduction, failure.

import type { VehicleEngine, VehicleEngine as VehicleEngineInterface } from './types.js';

/**
 * Vehicle engine system implementation.
 * R001 — Track engine health.
 * R002 — Reduce engine power.
 * R003 — Fail engine.
 */
export class VehicleEngineSystemImpl {
  private states: Map<string, VehicleEngine> = new Map();

  /** R001: Track engine health. The game tracks the engine health value. */
  trackHealth(vehicleId: string, health: number): void {
    const state = this.ensureState(vehicleId);
    state.health = Math.max(0, Math.min(100, health));
    state.running = state.health > 0;
    state.failed = state.health <= 0;

    // Power decreases linearly with health.
    state.powerMultiplier = state.health / 100;
  }

  /** R002: Reduce engine power. The game reduces engine power as health decreases. */
  reducePower(vehicleId: string, delta: number): void {
    const state = this.ensureState(vehicleId);
    state.health = Math.max(0, state.health - delta);
    state.powerMultiplier = state.health / 100;
    state.running = state.health > 0;
    state.failed = state.health <= 0;
  }

  /** R003: Fail engine. The game fails the engine when health reaches zero. */
  failEngine(vehicleId: string): void {
    const state = this.ensureState(vehicleId);
    state.health = 0;
    state.running = false;
    state.powerMultiplier = 0;
    state.failed = true;
  }

  /** Get engine state. */
  getEngine(vehicleId: string): VehicleEngineInterface {
    return this.ensureState(vehicleId);
  }

  private ensureState(vehicleId: string): VehicleEngine {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        health: 100,
        running: true,
        powerMultiplier: 1,
        failed: false,
      });
    }
    return this.states.get(vehicleId)!;
  }
}
