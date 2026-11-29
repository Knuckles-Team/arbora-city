// spec: GAME-VEHICLE-INTERIOR-R001
// spec: GAME-VEHICLE-INTERIOR-R002
// spec: GAME-VEHICLE-INTERIOR-R003
// spec: GAME-VEHICLE-INTERIOR-R004
// Vehicle interior system — render, camera, controls, light.

import type { VehicleInteriorSystem } from './interfaces.js';

/**
 * Vehicle interior system implementation.
 * R001 — Render vehicle interior.
 * R002 — Switch to interior camera.
 * R003 — Show interior controls.
 * R004 — Light interior.
 */
export class VehicleInteriorSystemImpl implements VehicleInteriorSystem {
  private states: Map<string, InteriorState> = new Map();

  /** R001: Render vehicle interior. The game renders the vehicle interior when the player is inside. */
  render(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    state.visible = true;
    return state.visible;
  }

  /** R002: Switch to interior camera. The game switches the camera to interior view. */
  switchToInteriorCamera(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    state.cameraActive = true;
    return true;
  }

  /** R003: Show interior controls. The game shows interactive controls in the interior (steering, pedals). */
  showControls(vehicleId: string, show: boolean): void {
    const state = this.ensureState(vehicleId);
    state.controlsVisible = show;
  }

  /** R004: Light interior. The game lights the vehicle interior. */
  setInteriorLights(vehicleId: string, on: boolean): void {
    const state = this.ensureState(vehicleId);
    state.lightsEnabled = on;
  }

  private ensureState(vehicleId: string): InteriorState {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        visible: false,
        cameraActive: false,
        controlsVisible: false,
        lightsEnabled: false,
      });
    }
    return this.states.get(vehicleId)!;
  }
}

interface InteriorState {
  visible: boolean;
  cameraActive: boolean;
  controlsVisible: boolean;
  lightsEnabled: boolean;
}
