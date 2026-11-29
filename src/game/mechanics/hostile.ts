// GAME-MECHANICS-R002 — Hostile detection: increase wanted level on civilian hit

import type { WantedState } from './wanted.js';
import { onCivilianHit } from './wanted.js';

/**
 * Register a civilian hit from a raycast result.
 * Delegates to onCivilianHit to update the wanted level. (R002)
 */
export function registerCivilianHit(wantedState: WantedState): WantedState {
  return onCivilianHit(wantedState);
}

/**
 * Check if a hit target is a civilian.
 * Returns true if the target should increment the wanted level.
 */
export function isCivilianHit(target: { type: string }): boolean {
  return target.type === 'civilian';
}
