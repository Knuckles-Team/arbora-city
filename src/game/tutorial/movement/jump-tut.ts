// CITY-PROGRESSION-R006.3 — Teach jump with spacebar

import { type TutorialStep } from '../core/start';
import { defineStep } from '../flow/define';

/**
 * Teach jump.
 * CITY-PROGRESSION-R006.3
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
