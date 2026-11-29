// GAME-ANIMATIONS-CORE-R001 — Play an animation on a character model

import { AnimationState, setAnimationState } from './state.js';

/**
 * Play an animation on a character.
 * Records the animation state as playing.
 * @param characterId — the character identifier
 * @param animation — animation name to play
 * @returns true if played successfully
 */
export function playAnimation(characterId: string, animation: string): boolean {
  if (!animation || typeof animation !== 'string') {
    return false;
  }

  setAnimationState(characterId, animation, AnimationState.Playing, 0);
  return true;
}

/**
 * Play an animation at a specific playhead position.
 * @param characterId — the character identifier
 * @param animation — animation name
 * @param playhead — normalized start position (0-1)
 * @returns true if played successfully
 */
export function playAnimationAt(
  characterId: string,
  animation: string,
  playhead: number,
): boolean {
  if (!animation || playhead < 0 || playhead > 1) {
    return false;
  }

  setAnimationState(characterId, animation, AnimationState.Playing, playhead);
  return true;
}
