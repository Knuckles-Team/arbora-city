// CITY-PROGRESSION-R006.3 — Teach crouch with control

import { type TutorialStep } from '../core/start';
import { defineStep } from '../flow/define';

/**
 * Teach crouch.
 * CITY-PROGRESSION-R006.3
 */
export function teachCrouch(): TutorialStep {
  return defineStep('crouch', 'Crouch', 'Press Ctrl to crouch. Pass through the low opening.', 'challenge');
}

/**
 * Track crouch activity.
 */
export function isCrouching(inputState: { ctrl: boolean }): boolean {
  return inputState.ctrl;
}
