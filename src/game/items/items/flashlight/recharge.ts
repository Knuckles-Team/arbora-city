// GAME-ITEMS-FLASHLIGHT-R004 — Recharge the flashlight battery
// spec: GAME-ITEMS-FLASHLIGHT-R004

import { type FlashlightState } from '../types.js';

export interface RechargeResult {
  newState: FlashlightState;
  chargedAmount: number;
  isFull: boolean;
}

/**
 * Recharge the flashlight battery.
 * If the flashlight is on, it must be turned off first (or recharge rate is halved).
 */
export function rechargeBattery(
  state: FlashlightState,
  deltaTimeMs: number,
): RechargeResult {
  if (state.battery >= 100) {
    return { newState: state, chargedAmount: 0, isFull: true };
  }

  // Reduce recharge rate while the flashlight is on
  let rate = state.rechargeRate;
  if (state.isOn) {
    rate = rate * 0.5; // Half speed while active
  }

  const deltaTimeSec = deltaTimeMs / 1000;
  const chargeAmount = rate * deltaTimeSec;
  const newBattery = Math.min(100, state.battery + chargeAmount);

  return {
    newState: { ...state, battery: newBattery },
    chargedAmount: newBattery - state.battery,
    isFull: newBattery >= 100,
  };
}

/**
 * Instantly recharge the battery (e.g. at a charging station).
 * If keepState is true, preserves the on/off state.
 */
export function instantRecharge(
  state: FlashlightState,
  keepState: boolean = true,
): FlashlightState {
  const base: FlashlightState = {
    ...state,
    battery: 100,
  };
  if (!keepState) {
    return { ...base, isOn: false };
  }
  return base;
}

/** Check if the battery is fully charged. */
export function isFullyCharged(state: FlashlightState): boolean {
  return state.battery >= 100;
}
