// spec: GAME-VEHICLE-CUSTOMIZE-R001
// spec: GAME-VEHICLE-CUSTOMIZE-R002
// spec: GAME-VEHICLE-CUSTOMIZE-R003
// spec: GAME-VEHICLE-CUSTOMIZE-R004
// Vehicle customize system — paint, decal, accessory, preview.

import type {
  InteractionResult,
  VehicleCustomization,
} from './interfaces.js';

/**
 * Vehicle customization system implementation.
 * R001 — Change vehicle paint.
 * R002 — Add vehicle decal.
 * R003 — Add vehicle accessory.
 * R004 — Preview customization.
 */
export class VehicleCustomizeSystemImpl {
  private customizations: Map<string, VehicleCustomization> = new Map();

  /** R001: Change vehicle paint. The game changes the vehicle paint color. */
  changePaint(vehicleId: string, color: string): void {
    this.ensureState(vehicleId).paintColor = color;
  }

  /** R002: Add vehicle decal. The game adds a decal to the vehicle. */
  addDecal(vehicleId: string, decal: string): void {
    const state = this.ensureState(vehicleId);
    if (!state.decals.includes(decal)) {
      state.decals.push(decal);
    }
  }

  /** R003: Add vehicle accessory. The game adds an accessory to the vehicle. */
  addAccessory(vehicleId: string, accessory: string): void {
    const state = this.ensureState(vehicleId);
    if (!state.accessories.includes(accessory)) {
      state.accessories.push(accessory);
    }
  }

  /** R004: Preview customization. The game previews customization changes. */
  preview(vehicleId: string): InteractionResult {
    const state = this.customizations.get(vehicleId);
    if (!state) {
      return { success: false, message: 'No customizations defined' };
    }
    return {
      success: true,
      message: 'Customization preview ready',
      effect: {
        paintColor: state.paintColor,
        decals: [...state.decals],
        accessories: [...state.accessories],
      },
    };
  }

  /** Get full customization state. */
  getCustomization(vehicleId: string): VehicleCustomization {
    return this.customizations.get(vehicleId) ?? {
      paintColor: '#FFFFFF',
      decals: [],
      accessories: [],
    };
  }

  private ensureState(vehicleId: string): VehicleCustomization {
    if (!this.customizations.has(vehicleId)) {
      this.customizations.set(vehicleId, {
        paintColor: '#FFFFFF',
        decals: [],
        accessories: [],
      });
    }
    return this.customizations.get(vehicleId)!;
  }
}
