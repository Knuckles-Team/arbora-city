// GAME-TUTORIAL-CORE-R006 — Track which tutorial step the player is on

import { getTutorialState } from './start.ts';

/**
 * Track tutorial progress.
 * GAME-TUTORIAL-CORE-R006
 */
export function getProgress(): { current: number; total: number; percentage: number; stepId: string } {
  const state = getTutorialState();
  const total = state.steps.length;
  const current = state.currentIndex;

  return {
    current,
    total,
    percentage: total > 0 ? (current / total) * 100 : 0,
    stepId: state.currentStep?.id ?? '',
  };
}

/**
 * Check if a step is completed.
 */
export function isStepCompleted(stepId: string): boolean {
  const state = getTutorialState();
  for (let i = 0; i <= state.currentIndex && i < state.steps.length; i++) {
    if (state.steps[i].id === stepId) return true;
  }
  return false;
}

/**
 * Check if all steps are completed.
 */
export function isAllCompleted(): boolean {
  const state = getTutorialState();
  return state.currentIndex >= state.steps.length - 1;
}
