// GAME-ANIMATIONS-CHARACTER-R008 — Play interact animation when the character interacts

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play interact animation.
 * Triggers the interaction animation when the character interacts with an object or NPC.
 * @param characterId — the character identifier
 * @param interaction — type of interaction
 * @returns true if interact animation played
 */
export function playInteract(
  characterId: string,
  interaction: string = 'interact',
): boolean {
  playAnimation(characterId, interaction);
  setAnimationState(characterId, interaction, AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently interacting.
 * @param characterId — the character identifier
 * @returns true if interacting
 */
export function isInteracting(characterId: string): boolean {
  const state = globalState.get(characterId);
  if (!state || !state.currentAnimation) return false;
  return state.currentAnimation !== 'idle'
    && state.currentAnimation !== 'walk'
    && state.currentAnimation !== 'run'
    && state.currentAnimation !== 'crouch'
    && state.currentAnimation !== 'stand'
    && state.currentAnimation !== 'jump'
    && state.currentAnimation !== 'swim'
    && state.currentAnimation !== 'treading'
    && state.currentAnimation !== 'prone'
    && state.currentAnimation !== 'aim'
    && state.currentAnimation !== 'hipfire';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
