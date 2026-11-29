// GAME-TUTORIAL-CORE-R007 — Allow replaying a previous tutorial step

import { getTutorialState, type TutorialStep } from './start';

/**
 * Repeat a tutorial step.
 * GAME-TUTORIAL-CORE-R007
 */
export function repeatStep(stepIndex: number): TutorialStep | null {
  const state = getTutorialState();
  if (stepIndex < 0 || stepIndex >= state.steps.length) return null;
  if (stepIndex > state.currentIndex) return null;

  state.currentIndex = stepIndex;
  state.currentStep = state.steps[stepIndex];
  return state.currentStep;
}

/**
 * Get available repeat steps.
 */
export function getRepeatableSteps(): TutorialStep[] {
  const state = getTutorialState();
  return state.steps.slice(0, Math.max(0, state.currentIndex + 1));
}
