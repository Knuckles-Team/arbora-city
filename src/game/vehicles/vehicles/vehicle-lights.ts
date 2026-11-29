// spec: GAME-VEHICLE-LIGHTS-R001
// spec: GAME-VEHICLE-LIGHTS-R002
// spec: GAME-VEHICLE-LIGHTS-R003
// spec: GAME-VEHICLE-LIGHTS-R004
// spec: GAME-VEHICLE-LIGHTS-R005
// Vehicle lights system — headlights, taillights, brake, indicators, toggle.

import type { VehicleLights, VehicleLightSystem } from './interfaces.js';

/**
 * Vehicle lights system implementation.
 * R001 — Place vehicle headlights.
 * R002 — Place vehicle taillights.
 * R003 — Activate brake lights.
 * R004 — Blink indicator lights.
 * R005 — Toggle vehicle lights.
 */
export class VehicleLightsSystemImpl implements VehicleLightSystem {
  private states: Map<string, VehicleLights> = new Map();

  /** R001: Place vehicle headlights. The game places headlights on a vehicle. */
  setHeadlights(vehicleId: string, on: boolean): void {
    this.ensureState(vehicleId).headlights = on;
  }

  /** R002: Place vehicle taillights. The game places taillights on a vehicle. */
  setTaillights(vehicleId: string, on: boolean): void {
    this.ensureState(vehicleId).taillights = on;
  }

  /** R003: Activate brake lights. The game activates brake lights when slowing down. */
  activateBrakeLights(vehicleId: string, active: boolean): void {
    this.ensureState(vehicleId).brakeLights = active;
  }

  /** R004: Blink indicator lights. The game blinks indicator lights when turning. */
  setIndicator(
    vehicleId: string,
    side: 'left' | 'right',
    blink: boolean,
  ): void {
    const state = this.ensureState(vehicleId);
    if (side === 'left') {
      state.indicatorLeft = blink;
    } else {
      state.indicatorRight = blink;
    }
  }

  /** R005: Toggle vehicle lights. The game toggles vehicle headlights on and off. */
  toggleHeadlights(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    state.headlights = !state.headlights;
    return state.headlights;
  }

  /** Get current light state. */
  getLightState(vehicleId: string): VehicleLights {
    return this.ensureState(vehicleId);
  }

  private ensureState(vehicleId: string): VehicleLights {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        headlights: false,
        taillights: true,
        brakeLights: false,
        indicatorLeft: false,
        indicatorRight: false,
        indicatorBlinkPhase: 0,
      });
    }
    return this.states.get(vehicleId)!;
  }
}
