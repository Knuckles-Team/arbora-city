// <GAME-PLAYER-DODGE-R001>-R001
// <GAME-PLAYER-DODGE-R002>-R002
// <GAME-PLAYER-DODGE-R003>-R003
// <GAME-PLAYER-DODGE-R004>-R004

import { DodgeState } from './types.js';

const DEFAULT_COOLDOWN_MS = 500;
const DEFAULT_INVINCIBILITY_MS = 150;
const DODGE_INPUT_KEY = 'dodge';

const dodgeStates: Map<string, DodgeState> = new Map();

export function detectDodgeInput(playerId: string, inputKey: string): boolean {
  if (inputKey !== DODGE_INPUT_KEY) return false;
  return canDodge(playerId);
}

export function playDodgeAnimation(playerId: string): boolean {
  const state = ensureState(playerId);
  if (state.active) return false;
  state.active = true;
  state.invincible = true;
  state.lastDodgeAt = Date.now();
  state.cooldownRemaining = 0;
  return true;
}

export function grantInvincibility(playerId: string): boolean {
  const state = ensureState(playerId);
  if (!state.active) return false;
  return state.invincible;
}

export function applyDodgeCooldown(playerId: string): void {
  const state = ensureState(playerId);
  if (!state.active) return;

  state.cooldownRemaining = DEFAULT_COOLDOWN_MS;
  state.invincible = false;
  state.active = false;
}

export function updateDodge(dtMs: number): void {
  for (const state of dodgeStates.values()) {
    if (state.cooldownRemaining > 0) {
      state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dtMs);
    }
  }
}

export function canDodge(playerId: string): boolean {
  const state = ensureState(playerId);
  return !state.active && state.cooldownRemaining <= 0;
}

export function getDodgeState(playerId: string): DodgeState {
  return ensureState(playerId);
}

export function isInvincible(playerId: string): boolean {
  const state = ensureState(playerId);
  return state.active && state.invincible;
}

export function isDodgeActive(playerId: string): boolean {
  const state = ensureState(playerId);
  return state.active;
}

function ensureState(playerId: string): DodgeState {
  if (!dodgeStates.has(playerId)) {
    dodgeStates.set(playerId, {
      active: false,
      invincible: false,
      cooldownRemaining: 0,
      lastDodgeAt: 0,
    });
  }
  return dodgeStates.get(playerId)!;
}
