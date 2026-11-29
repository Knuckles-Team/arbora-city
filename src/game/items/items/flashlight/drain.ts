// GAME-ITEMS-FLASHLIGHT-R003 — Drain flashlight battery while active
// spec: GAME-ITEMS-FLASHLIGHT-R003

import { type FlashlightState } from '../types.js';

export interface BatteryDrainResult {
  newState: FlashlightState;
  batteryRemaining: number;
  depleted: boolean;
  wasOn: boolean;
}

/**
 * Drain battery over a time delta.
 * Called each tick/frame while the flashlight is on.
 * Automatically turns off the flashlight when battery reaches 0.
 */
export function drainBattery(
  state: FlashlightState,
  deltaTimeMs: number,
): BatteryDrainResult {
  const deltaTimeSec = deltaTimeMs / 1000;
  const drainAmount = state.drainRate * deltaTimeSec;

  const wasOn = state.isOn;
  let newBattery = state.battery - drainAmount;

  let depleted = false;
  let newState = state;

  if (newBattery <= 0) {
    newBattery = 0;
    depleted = true;
    // Auto-turn off when battery is empty
    newState = { ...state, battery: 0, isOn: false };
  } else {
    newState = { ...state, battery: newBattery };
  }

  return {
    newState,
    batteryRemaining: Math.round(newBattery),
    depleted,
    wasOn,
  };
}

/** Get seconds of battery remaining. */
export function secondsRemaining(state: FlashlightState): number {
  if (state.drainRate <= 0) return Infinity;
  if (!state.isOn) return Infinity;
  return state.battery / state.drainRate;
}

/** Get minutes of battery remaining. */
export function minutesRemaining(state: FlashlightState): number {
  return secondsRemaining(state) / 60;
}

/** Check if the battery is low (below 10%). */
export function isBatteryLow(state: FlashlightState): boolean {
  return state.battery <= 10 && state.isOn;
}
