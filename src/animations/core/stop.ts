// GAME-ANIMATIONS-CORE-R002 — Stop an animation on a character model

import { setAnimationState, AnimationState } from './state.js';

/**
 * Stop an active animation on a character.
 * @param characterId — the character identifier
 * @returns true if stopped
 */
export function stopAnimation(characterId: string): boolean {
  const state = setAnimationState(characterId, null, AnimationState.Stopped, 0);
  return state.state === AnimationState.Stopped;
}

/**
 * Stop an animation and optionally skip to the end.
 * @param characterId — the character identifier
 * @param skipToEnd — if true, set playhead to 1
 * @returns true if stopped
 */
export function stopAnimationAtEnd(characterId: string, skipToEnd = false): boolean {
  const playhead = skipToEnd ? 1 : 0;
  setAnimationState(characterId, null, AnimationState.Stopped, playhead);
  return true;
}
