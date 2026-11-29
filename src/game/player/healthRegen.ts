// <GAME-PLAYER-HEALTH-REGEN-R001>-R001
// <GAME-PLAYER-HEALTH-REGEN-R002>-R002
// <GAME-PLAYER-HEALTH-REGEN-R003>-R003
// <GAME-PLAYER-HEALTH-REGEN-R004>-R004

import { HealthRegenState } from './types.js';

const DEFAULT_REGEN_RATE = 1;
const DEFAULT_MAX_HEALTH = 100;
const PAUSE_DURATION_MS = 3000;
const DAMAGE_THRESHOLD = 0;
const INCREASE_AMOUNT = 2;

const regenStates: Map<string, HealthRegenState> = new Map();

export function setRegenRate(playerId: string, rate: number): void {
  ensureState(playerId);
  const state = regenStates.get(playerId)!;
  if (rate < 0) return;
  state.ratePerSecond = rate;
  state.lastUpdate = Date.now();
}

export function getRegenRate(playerId: string): number {
  const state = regenStates.get(playerId);
  return state?.ratePerSecond ?? DEFAULT_REGEN_RATE;
}

export function startRegen(playerId: string): number {
  ensureState(playerId);
  const state = regenStates.get(playerId)!;
  state.paused = false;
  state.lastUpdate = Date.now();
  return state.ratePerSecond;
}

export function pauseOnDamage(playerId: string): void {
  const state = regenStates.get(playerId);
  if (!state) return;
  state.paused = true;
  state.pausedUntil = Date.now() + PAUSE_DURATION_MS;
}

export function checkPaused(playerId: string): boolean {
  const state = regenStates.get(playerId);
  if (!state) return true;
  if (!state.paused) return false;
  if (Date.now() >= state.pausedUntil) {
    state.paused = false;
    state.lastUpdate = Date.now();
    return false;
  }
  return true;
}

export function increaseRegen(playerId: string): number {
  const state = ensureState(playerId);
  state.ratePerSecond += INCREASE_AMOUNT;
  return state.ratePerSecond;
}

export function calculateRegenTick(playerId: string, currentHealth: number): number {
  const state = regenStates.get(playerId);
  if (!state) return currentHealth;

  if (state.paused && Date.now() < state.pausedUntil) {
    return currentHealth;
  }

  if (state.paused) {
    state.paused = false;
    state.lastUpdate = Date.now();
  }

  const now = Date.now();
  const elapsedSeconds = (now - state.lastUpdate) / 1000;
  state.lastUpdate = now;

  if (elapsedSeconds <= 0) return currentHealth;

  const regenAmount = elapsedSeconds * state.ratePerSecond;
  const newHealth = Math.min(currentHealth + regenAmount, DEFAULT_MAX_HEALTH);
  return newHealth;
}

export function getRegenState(playerId: string): HealthRegenState | null {
  return regenStates.get(playerId) ?? null;
}

function ensureState(playerId: string): HealthRegenState {
  if (!regenStates.has(playerId)) {
    const state: HealthRegenState = {
      ratePerSecond: DEFAULT_REGEN_RATE,
      paused: false,
      pausedUntil: 0,
      lastUpdate: Date.now(),
    };
    regenStates.set(playerId, state);
  }
  return regenStates.get(playerId)!;
}
