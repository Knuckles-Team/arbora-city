// GAME-TUTORIAL-MOVEMENT-R003 — Teach sprint with shift

import { type TutorialStep } from '../core/start';
import { defineStep } from '../flow/define';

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
