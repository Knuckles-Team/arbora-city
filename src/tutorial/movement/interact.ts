// GAME-TUTORIAL-MOVEMENT-R006 — Teach interaction with E key

import { TutorialStep } from '../core/start.ts';
import { defineStep } from '../flow/define.ts';

/**
 * Teach interaction.
 * GAME-TUTORIAL-MOVEMENT-R006
 */
export function teachInteraction(): TutorialStep {
  return defineStep('interact', 'Interaction', 'Press E to interact with objects. Open the door to proceed.', 'challenge');
}

/**
 * Track interaction completion.
 */
export function didInteract(inputState: { e: boolean }, targetDistance: number): boolean {
  return inputState.e && targetDistance < 5;
}
