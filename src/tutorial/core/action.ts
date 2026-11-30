// GAME-TUTORIAL-CORE-R008 — Trigger tutorial steps based on player actions

import { getTutorialState, TutorialStep } from './start.ts';

export interface ActionTrigger {
  action: string;
  stepId: string;
}

const triggers: ActionTrigger[] = [];

/**
 * Register an action trigger for a tutorial step.
 */
export function registerTrigger(action: string, stepId: string): void {
  triggers.push({ action, stepId });
}

/**
 * Trigger tutorial by action.
 * GAME-TUTORIAL-CORE-R008
 */
export function triggerByAction(action: string): boolean {
  const state = getTutorialState();
  if (state.completed || state.skipped) return false;

  const trigger = triggers.find(t => t.action === action);
  if (!trigger) return false;

  const step = state.steps.find(s => s.id === trigger.stepId);
  if (step) {
    state.currentStep = step;
    return true;
  }

  return false;
}

/**
 * Get all registered triggers.
 */
export function getTriggers(): ActionTrigger[] {
  return [...triggers];
}

/**
 * Clear triggers (for testing).
 */
export function clearTriggers(): void {
  triggers.length = 0;
}
