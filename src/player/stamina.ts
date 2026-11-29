// <GAME-PLAYER-STAMINA-R001>-R001
// <GAME-PLAYER-STAMINA-R002>-R002
// <GAME-PLAYER-STAMINA-R003>-R003
// <GAME-PLAYER-STAMINA-R004>-R004

import { StaminaState } from './types.js';

const DEFAULT_STAMINA = 100;
const DEFAULT_MAXIMUM = 100;
const DEFAULT_REGEN_RATE = 5;
const SPRINT_COST = 10;
const REGEN_DELAY_MS = 2000;

const staminaStates: Map<string, StaminaState> = new Map();

export function depleteStamina(playerId: string, cost: number): boolean {
  const state = ensureState(playerId);
  if (state.current >= cost) {
    state.current -= cost;
    state.lastRegenAt = Date.now();
    return true;
  }
  return false;
}

export function getStamina(playerId: string): number {
  const state = staminaStates.get(playerId);
  return state?.current ?? DEFAULT_STAMINA;
}

export function getMaxStamina(playerId: string): number {
  const state = staminaStates.get(playerId);
  return state?.maximum ?? DEFAULT_MAXIMUM;
}

export function regenStamina(playerId: string, dtMs: number): number {
  const state = ensureState(playerId);
  const now = Date.now();
  const timeSinceRegen = now - state.lastRegenAt;

  if (timeSinceRegen >= REGEN_DELAY_MS) {
    const elapsedSeconds = dtMs / 1000;
    const amount = elapsedSeconds * state.regenerationRate;
    state.current = Math.min(state.current + amount, state.maximum);
  }

  return state.current;
}

export function hasEnoughStamina(playerId: string, required: number): boolean {
  const state = ensureState(playerId);
  return state.current >= required;
}

export function checkStaminaAvailable(playerId: string, required: number): boolean {
  return hasEnoughStamina(playerId, required);
}

export function displayStamina(playerId: string): {
  current: number;
  maximum: number;
  percentage: number;
  depleted: boolean;
} {
  const state = ensureState(playerId);
  const percentage = (state.current / state.maximum) * 100;
  return {
    current: state.current,
    maximum: state.maximum,
    percentage,
    depleted: state.current <= 0,
  };
}

export function setStaminaMaximum(playerId: string, maximum: number): void {
  const state = ensureState(playerId);
  state.maximum = maximum;
  if (state.current > maximum) {
    state.current = maximum;
  }
}

export function setRegenRate(playerId: string, rate: number): void {
  const state = ensureState(playerId);
  state.regenerationRate = Math.max(0, rate);
}

function ensureState(playerId: string): StaminaState {
  if (!staminaStates.has(playerId)) {
    staminaStates.set(playerId, {
      current: DEFAULT_STAMINA,
      maximum: DEFAULT_MAXIMUM,
      regenerationRate: DEFAULT_REGEN_RATE,
      lastRegenAt: Date.now(),
    });
  }
  return staminaStates.get(playerId)!;
}
