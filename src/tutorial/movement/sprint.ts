// GAME-TUTORIAL-MOVEMENT-R003 — Teach sprint with shift

import { TutorialStep } from '../core/start.ts';
import { defineStep } from '../flow/define.ts';

/**
 * Teach sprint.
 * GAME-TUTORIAL-MOVEMENT-R003
 */
export function teachSprint(): TutorialStep {
  return defineStep('sprint', 'Sprint', 'Hold Shift to sprint. Cover the distance quickly.', 'challenge');
}

/**
 * Track sprint activity.
 */
export function isSprinting(inputState: { shift: boolean; moving: boolean }): boolean {
  return inputState.shift && inputState.moving;
}
