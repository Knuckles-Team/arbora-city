// Pulse the health bar when at low health
// GAME-HUD-HEALTH-R005

import { type HealthBarState } from '../types';

export interface PulseOptions {
  lowHealthThreshold: number;
  pulseSpeed: number;
  deltaMs: number;
}

/**
 * Pulse the health bar when at low health.
 * The game pulses the health bar when at low health.
 */
export function pulseHealthBar(
  state: HealthBarState,
  options: PulseOptions,
): HealthBarState {
  const percentage = state.current / state.maximum;
  const shouldPulse = percentage <= options.lowHealthThreshold;

  if (shouldPulse) {
    state.isPulsing = true;
    state.pulsePhase += options.pulseSpeed * (deltaMs(options.deltaMs));
  }

  return { ...state, isPulsing: state.isPulsing };
}

/**
 * Calculate effective alpha for pulsing health bar.
 */
export function getPulseAlpha(pulsePhase: number): number {
  return 0.5 + 0.5 * Math.sin(pulsePhase);
}

// Helper to convert delta ms to seconds
function deltaMs(ms: number): number {
  return ms / 1000;
}
