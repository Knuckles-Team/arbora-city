// GAME-TUTORIAL-FLOW-R002 — Progress the tutorial to the next step

import { getTutorialState } from '../core/start.ts';

/**
 * Progress tutorial step.
 * GAME-TUTORIAL-FLOW-R002
 */
export function progressStep(): boolean {
  const state = getTutorialState();
  if (state.currentIndex >= state.steps.length - 1) return false;

  state.currentIndex++;
  state.currentStep = state.steps[state.currentIndex];
  return true;
}

/**
 * Progress to a specific step.
 */
export function progressTo(index: number): boolean {
  const state = getTutorialState();
  if (index < 0 || index >= state.steps.length) return false;

  state.currentIndex = index;
  state.currentStep = state.steps[index];
  return true;
}

/**
 * Check if step was progressed.
 */
export function canProgress(): boolean {
  const state = getTutorialState();
  return state.currentIndex < state.steps.length - 1;
}
