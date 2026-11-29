// GAME-ANIMATIONS-CHARACTER-R004 — Play crouch animation when the character crouches

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play crouch animation.
 * Triggers the crouch animation when the character goes into a crouching pose.
 * @param characterId — the character identifier
 * @returns true if crouch animation played
 */
export function playCrouch(characterId: string): boolean {
  playAnimation(characterId, 'crouch');
  setAnimationState(characterId, 'crouch', AnimationState.Playing);
  return true;
}

/**
 * Play standing up from crouch.
 * @param characterId — the character identifier
 * @returns true if stand animation played
 */
export function playStand(characterId: string): boolean {
  playAnimation(characterId, 'stand');
  setAnimationState(characterId, 'stand', AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently crouching.
 * @param characterId — the character identifier
 * @returns true if crouching
 */
export function isCrouching(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'crouch';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
