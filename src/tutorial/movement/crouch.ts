// GAME-TUTORIAL-MOVEMENT-R005 — Teach crouch with control

import { TutorialStep } from '../core/start.ts';
import { defineStep } from '../flow/define.ts';

/**
 * Teach crouch.
 * GAME-TUTORIAL-MOVEMENT-R005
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
