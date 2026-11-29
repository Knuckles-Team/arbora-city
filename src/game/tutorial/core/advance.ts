// GAME-TUTORIAL-CORE-R003 — Advance to the next tutorial step

import { getTutorialState, type TutorialStep } from './start';

/**
 * Advance tutorial step.
 * GAME-TUTORIAL-CORE-R003
 */
export function advanceStep(): boolean {
  const state = getTutorialState();
  if (state.currentIndex >= state.steps.length - 1) {
    state.completed = true;
    return false;
  }

  state.currentIndex++;
  state.currentStep = state.steps[state.currentIndex];
  return true;
}

/**
 * Check if there are more steps.
 */
export function hasMoreSteps(): boolean {
  return getTutorialState().currentIndex < getTutorialState().steps.length - 1;
}

/**
 * Get the next step.
 */
export function getNextStep(): TutorialStep | null {
  const state = getTutorialState();
  if (state.currentIndex + 1 < state.steps.length) {
    return state.steps[state.currentIndex + 1];
  }
  return null;
}
