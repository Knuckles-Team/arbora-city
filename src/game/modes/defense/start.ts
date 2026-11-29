// GAME-MODES-DEFENSE-R001 — Start a defense game mode

import { type WorldPosition } from '../../types/mode';

export interface DefenseBase {
  position: WorldPosition;
  maxHealth: number;
  currentHealth: number;
  radius: number;
}

export interface DefenseSettings {
  baseHealth: number;
  basePosition: WorldPosition;
  baseRadius: number;
  waveDurationMs: number;
  waveCount: number;
  turretCost: number;
}

export interface DefenseMatchState {
  status: 'idle' | 'active' | 'ended';
  settings: DefenseSettings;
  base: DefenseBase;
  currentWave: number;
  startTime: number;
  turretCount: number;
}

const state: DefenseMatchState = {
  status: 'idle',
  settings: { baseHealth: 500, basePosition: { x: 0, y: 0, z: 0 }, baseRadius: 20, waveDurationMs: 60000, waveCount: 10, turretCost: 100 },
  base: { position: { x: 0, y: 0, z: 0 }, maxHealth: 500, currentHealth: 500, radius: 20 },
  currentWave: 0,
  startTime: 0,
  turretCount: 0,
};

/**
 * Start a defense game mode.
 * GAME-MODES-DEFENSE-R001
 */
export function startDefenseMatch(settings?: Partial<DefenseSettings>): DefenseMatchState {
  state.status = 'active';
  if (settings) {
    state.settings = { ...state.settings, ...settings };
    state.base.maxHealth = settings.baseHealth ?? state.settings.baseHealth;
    state.base.currentHealth = state.base.maxHealth;
    state.base.position = settings.basePosition ?? state.settings.basePosition;
    state.base.radius = settings.baseRadius ?? state.settings.baseRadius;
  }
  state.currentWave = 1;
  state.startTime = Date.now();
  state.turretCount = 0;
  return state;
}

/**
 * Get the current defense match state.
 */
export function getDefenseState(): DefenseMatchState {
  return state;
}

/**
 * Get the base to defend.
 */
export function getBase(): DefenseBase {
  return state.base;
}

/**
 * Reset defense state (for testing).
 */
export function resetDefense(): void {
  state.status = 'idle';
  state.currentWave = 0;
  state.startTime = 0;
  state.turretCount = 0;
  state.base.currentHealth = state.base.maxHealth;
}
