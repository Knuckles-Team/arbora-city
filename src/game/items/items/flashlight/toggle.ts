// GAME-ITEMS-FLASHLIGHT-R001 — Toggle flashlight on and off
// spec: GAME-ITEMS-FLASHLIGHT-R001

import { type FlashlightState } from '../types.js';

export interface ToggleResult {
  newState: FlashlightState;
  wasOn: boolean;
  wasOff: boolean;
  reason?: string;
}

/**
 * Toggle the flashlight on or off.
 * Will not turn on if battery is depleted.
 */
export function toggleFlashlight(
  state: FlashlightState,
): ToggleResult {
  const wasOn = state.isOn;

  if (wasOn) {
    // Turn off
    return {
      newState: { ...state, isOn: false },
      wasOn: true,
      wasOff: false,
    };
  }

  // Turn on — check battery
  if (state.battery <= 0) {
    return {
      newState: state,
      wasOn: false,
      wasOff: true,
      reason: 'Battery depleted — cannot turn on',
    };
  }

  return {
    newState: { ...state, isOn: true },
    wasOn: false,
    wasOff: true,
  };
}

/** Force-turn the flashlight on (bypass battery check). */
export function forceOn(state: FlashlightState): FlashlightState {
  return { ...state, isOn: true };
}

/** Force-turn the flashlight off. */
export function forceOff(state: FlashlightState): FlashlightState {
  return { ...state, isOn: false };
}

/** Get the current battery percentage (0-100). */
export function getBatteryPercent(state: FlashlightState): number {
  return Math.round(state.battery);
}

/** Check if the flashlight is on and has power. */
export function canUse(state: FlashlightState): boolean {
  return state.isOn || state.battery > 0;
}
