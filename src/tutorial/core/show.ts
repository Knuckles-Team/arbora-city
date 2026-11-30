// GAME-TUTORIAL-CORE-R002 — Display a tutorial step with instructions

import { getTutorialState } from './start.ts';

/**
 * Show tutorial step.
 * GAME-TUTORIAL-CORE-R002
 */
export function showStep(): { id: string; title: string; description: string; type: string } | null {
  const state = getTutorialState();
  if (state.currentIndex < state.steps.length && state.currentIndex >= 0) {
    const step = state.steps[state.currentIndex];
    state.currentStep = step;
    return { id: step.id, title: step.title, description: step.description, type: step.type };
  }
  return null;
}

/**
 * Get the current step.
 */
export function getCurrentStep(): { id: string; title: string; description: string; type: string } | null {
  return stateToDisplay(getTutorialState().currentStep);
}

function stateToDisplay(step: import('./start').TutorialStep | null): { id: string; title: string; description: string; type: string } | null {
  if (!step) return null;
  return { id: step.id, title: step.title, description: step.description, type: step.type };
}

/**
 * Get the step count.
 */
export function getStepCount(): number {
  return getTutorialState().steps.length;
}

/**
 * Get the current step number.
 */
export function getCurrentStepNumber(): number {
  return getTutorialState().currentIndex + 1;
}
