// CITY-PROGRESSION-R006.2 — Define a tutorial step

import { type TutorialStep } from '../core/start';

const steps: TutorialStep[] = [];

/**
 * Define tutorial step.
 * CITY-PROGRESSION-R006.2
 */
export function defineStep(id: string, title: string, description: string, type: TutorialStep['type']): TutorialStep {
  const step: TutorialStep = { id, title, description, type };
  steps.push(step);
  return step;
}

/**
 * Get all defined steps.
 */
export function getDefinedSteps(): TutorialStep[] {
  return [...steps];
}

/**
 * Get a step by ID.
 */
export function getStep(id: string): TutorialStep | undefined {
  return steps.find(s => s.id === id);
}

/**
 * Clear defined steps (for testing).
 */
export function clearSteps(): void {
  steps.length = 0;
}
