// GAME-MODES-KING-OF-HILL-R003 — Capture a hill when players stand in it

import { getKOTHState } from './start.ts';

export interface CaptureState {
  team: 'red' | 'blue';
  progressMs: number;
  requiredTimeMs: number;
  captured: boolean;
}

let captureState: CaptureState = { team: 'red', progressMs: 0, requiredTimeMs: 5000, captured: false };

/**
 * Capture a hill when players stand in it.
 * GAME-MODES-KING-OF-HILL-R003
 */
export function beginCapture(team: 'red' | 'blue', captureTimeMs: number): void {
  captureState = { team, progressMs: 0, requiredTimeMs: captureTimeMs, captured: false };
}

/**
 * Update capture progress.
 */
export function updateCapture(deltaMs: number, playerCountInHill: number): boolean {
  if (captureState.captured) return false;

  // More players in the hill = faster capture
  const speedMultiplier = 1 + (playerCountInHill - 1) * 0.5;
  captureState.progressMs += deltaMs * speedMultiplier;

  if (captureState.progressMs >= captureState.requiredTimeMs) {
    captureState.captured = true;
    return true;
  }
  return false;
}

/**
 * Get the capture progress percentage.
 */
export function getCaptureProgress(): number {
  return Math.min(100, (captureState.progressMs / captureState.requiredTimeMs) * 100);
}

/**
 * Check if the hill has been captured.
 */
export function isCaptured(): boolean {
  return captureState.captured;
}

/**
 * Get the capturing team.
 */
export function getCapturingTeam(): 'red' | 'blue' | null {
  return captureState.captured ? captureState.team : null;
}

/**
 * Cancel capture (players left the hill).
 */
export function cancelCapture(): void {
  captureState = { team: 'red', progressMs: 0, requiredTimeMs: 5000, captured: false };
}

/**
 * Reset capture state (for testing).
 */
export function resetCapture(): void {
  captureState = { team: 'red', progressMs: 0, requiredTimeMs: 5000, captured: false };
}
