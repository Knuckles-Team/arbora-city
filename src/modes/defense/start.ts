// GAME-MODES-DEFENSE-R001 — Start a defense game mode

import { WorldPosition } from '../../types/mode.js';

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

let state: DefenseMatchState = {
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
  state.currentWave = 1;
  state.startTime = Date.now();
  state.turretCount = 0;

  if (settings) {
    // Only apply the settings that are provided
    if (settings.baseHealth !== undefined) state.settings.baseHealth = settings.baseHealth;
    if (settings.basePosition !== undefined) state.settings.basePosition = settings.basePosition;
    if (settings.baseRadius !== undefined) state.settings.baseRadius = settings.baseRadius;
    if (settings.waveDurationMs !== undefined) state.settings.waveDurationMs = settings.waveDurationMs;
    if (settings.waveCount !== undefined) state.settings.waveCount = settings.waveCount;
    if (settings.turretCost !== undefined) state.settings.turretCost = settings.turretCost;

    state.base.maxHealth = settings.baseHealth ?? state.settings.baseHealth;
    state.base.currentHealth = state.base.maxHealth;
    state.base.position = settings.basePosition ?? state.settings.basePosition;
    state.base.radius = settings.baseRadius ?? state.settings.baseRadius;
  }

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
  state.settings = { baseHealth: 500, basePosition: { x: 0, y: 0, z: 0 }, baseRadius: 20, waveDurationMs: 60000, waveCount: 10, turretCost: 100 };
  state.base = { position: { x: 0, y: 0, z: 0 }, maxHealth: 500, currentHealth: 500, radius: 20 };
  state.currentWave = 0;
  state.startTime = 0;
  state.turretCount = 0;
}
