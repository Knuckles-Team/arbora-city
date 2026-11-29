// GAME-TUTORIAL-MOVEMENT-R002 — Teach mouse look

import { type TutorialStep } from '../core/start';
import { defineStep } from '../flow/define';

/**
 * Teach mouse look.
 * GAME-TUTORIAL-MOVEMENT-R002
 */
export function teachMouseLook(): TutorialStep {
  return defineStep('mouse-look', 'Mouse Look', 'Click and drag the mouse to look around. Aim at the markers.', 'challenge');
}

/**
 * Track mouse look progress.
 */
export function trackLook(pitch: number, yaw: number, targetPitch: number, targetYaw: number): boolean {
  return Math.abs(pitch - targetPitch) < 0.3 && Math.abs(yaw - targetYaw) < 0.3;
}
