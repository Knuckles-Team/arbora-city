// GAME-MODES-KING-OF-HILL-R004 — Track the hold timer for a captured hill

import { getKOTHState } from './start.ts';

/**
 * Track the hold timer for a captured hill.
 * GAME-MODES-KING-OF-HILL-R004
 */
export function startHoldTimer(): void {
  const state = getKOTHState();
  state.holdTimeMs = 0;
}

/**
 * Update the hold timer.
 */
export function updateHoldTimer(deltaMs: number): void {
  const state = getKOTHState();
  state.holdTimeMs += deltaMs;
}

/**
 * Get the current hold time.
 */
export function getHoldTime(): number {
  return getKOTHState().holdTimeMs;
}

/**
 * Get the hold time as a formatted string.
 */
export function getFormattedHoldTime(): string {
  const seconds = Math.floor(getHoldTime() / 1000);
  return `${seconds}s`;
}

/**
 * Check if enough time has passed to award points.
 */
export function shouldAwardPoints(thresholdMs: number): boolean {
  return getHoldTime() >= thresholdMs;
}

/**
 * Reset hold timer.
 */
export function resetHoldTimer(): void {
  getKOTHState().holdTimeMs = 0;
}
