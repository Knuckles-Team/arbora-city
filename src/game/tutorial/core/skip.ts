// CITY-PROGRESSION-R006.1 — Allow the player to skip the tutorial

import { getTutorialState } from './start';

/**
 * Skip tutorial.
 * CITY-PROGRESSION-R006.1
 */
export function skipTutorial(): boolean {
  const state = getTutorialState();
  if (state.skipped || state.completed) return false;

  state.skipped = true;
  state.started = false;
  return true;
}

/**
 * Check if tutorial was skipped.
 */
export function wasSkipped(): boolean {
  return getTutorialState().skipped;
}

/**
 * Check if skipping is allowed.
 */
export function canSkip(): boolean {
  const state = getTutorialState();
  return state.started && !state.completed && !state.skipped;
}
