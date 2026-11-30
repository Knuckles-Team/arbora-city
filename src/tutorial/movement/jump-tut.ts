// GAME-TUTORIAL-MOVEMENT-R004 — Teach jump with spacebar

import { TutorialStep } from '../core/start.ts';
import { defineStep } from '../flow/define.ts';

/**
 * Teach jump.
 * GAME-TUTORIAL-MOVEMENT-R004
 */
export function teachJump(): TutorialStep {
  return defineStep('jump', 'Jump', 'Press Spacebar to jump. Reach the elevated platform.', 'challenge');
}

/**
 * Track jump completion.
 */
export function didJump(positionBefore: { y: number }, positionAfter: { y: number }): boolean {
  return positionAfter.y > positionBefore.y + 1;
}
