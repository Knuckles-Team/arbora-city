// GAME-MODES-BATTLE-ROYALE-R003 — Shrink the safe zone over time

import { WorldPosition } from '../../types/mode.js';
import { getBRMatchState, BRZone } from './start.ts';

interface ShrinkState {
  scheduled: boolean;
  countdownMs: number;
}

const shrinkState: ShrinkState = { scheduled: false, countdownMs: 0 };

/**
 * Schedule zone shrink.
 * GAME-MODES-BATTLE-ROYALE-R003
 */
export function scheduleShrink(): void {
  const state = getBRMatchState();
  shrinkState.scheduled = true;
  shrinkState.countdownMs = state.settings.shrinkIntervalMs;
}

/**
 * Perform the zone shrink.
 */
export function shrinkZone(): boolean {
  const state = getBRMatchState();
  const currentZone = state.currentZone;

  if (currentZone.radius <= state.settings.minZoneRadius) {
    currentZone.shrinkPhase = 'stopped';
    return false;
  }

  const newRadius = Math.max(state.settings.minZoneRadius, currentZone.radius - state.settings.shrinkAmount);

  // Shift center slightly toward next target
  if (currentZone.nextCenter) {
    currentZone.center.x += (currentZone.nextCenter.x - currentZone.center.x) * 0.3;
    currentZone.center.z += (currentZone.nextCenter.z - currentZone.center.z) * 0.3;
  } else {
    currentZone.center.x += (Math.random() - 0.5) * state.settings.shrinkAmount;
    currentZone.center.z += (Math.random() - 0.5) * state.settings.shrinkAmount;
  }

  currentZone.radius = newRadius;
  shrinkState.scheduled = false;

  return true;
}

/**
 * Update the shrink countdown.
 */
export function updateShrinkCountdown(deltaMs: number): boolean {
  if (!shrinkState.scheduled) return false;

  shrinkState.countdownMs -= deltaMs;
  if (shrinkState.countdownMs <= 0) {
    return shrinkZone();
  }
  return false;
}

/**
 * Get the shrink countdown remaining.
 */
export function getShrinkCountdown(): number {
  return shrinkState.scheduled ? shrinkState.countdownMs : 0;
}

/**
 * Check if zone is currently shrinking.
 */
export function isShrinking(): boolean {
  return shrinkState.scheduled;
}

/**
 * Reset shrink state (for testing).
 */
export function resetShrinkState(): void {
  shrinkState.scheduled = false;
  shrinkState.countdownMs = 0;
}
