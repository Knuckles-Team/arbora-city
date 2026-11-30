// GAME-TUTORIAL-MOVEMENT-R001 — Teach WASD movement

import { TutorialStep } from '../core/start.ts';
import { defineStep } from '../flow/define.ts';

/**
 * Teach WASD movement.
 * GAME-TUTORIAL-MOVEMENT-R001
 */
export function teachWASD(): TutorialStep {
  return defineStep('wasd', 'WASD Movement', 'Use W, A, S, D to move your character. Move toward the target.', 'challenge');
}

/**
 * Track WASD movement progress.
 */
export function trackMovement(position: { x: number; z: number }, target: { x: number; z: number }): boolean {
  const dx = position.x - target.x;
  const dz = position.z - target.z;
  return Math.sqrt(dx * dx + dz * dz) < 10;
}
