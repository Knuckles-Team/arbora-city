// GAME-ANIMATIONS-CHARACTER-R002 — Play run animation based on movement speed

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play run animation based on movement speed.
 * @param characterId — the character identifier
 * @param speed — movement speed (units per second)
 * @returns true if run animation played
 */
export function playRun(characterId: string, speed: number): boolean {
  if (speed <= 0) {
    return false;
  }

  // Threshold to transition from walk to run
  const walkThreshold = 2.0;
  if (speed <= walkThreshold) {
    return false;
  }

  playAnimation(characterId, 'run');
  setAnimationState(characterId, 'run', AnimationState.Playing);
  return true;
}

/**
 * Stop run animation.
 * @param characterId — the character identifier
 */
export function stopRun(characterId: string): void {
  setAnimationState(characterId, null, AnimationState.Stopped);
}

/**
 * Check if the character is currently running.
 * @param characterId — the character identifier
 * @returns true if running
 */
export function isRunning(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'run';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
