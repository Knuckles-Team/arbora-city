// CITY-PROGRESSION-R006.1 — Mark the tutorial as complete

import { getTutorialState } from './start';

/**
 * Complete tutorial.
 * CITY-PROGRESSION-R006.1
 */
export function completeTutorial(): boolean {
  const state = getTutorialState();
  if (state.completed || state.skipped) return false;

  state.completed = true;
  state.started = false;
  return true;
}

/**
 * Check if the tutorial is complete.
 */
export function isComplete(): boolean {
  return getTutorialState().completed;
}

/**
 * Mark all steps as done.
 */
export function forceComplete(): void {
  const state = getTutorialState();
  state.currentIndex = state.steps.length;
  state.completed = true;
  state.started = false;
}
