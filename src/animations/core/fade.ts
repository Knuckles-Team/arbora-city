// GAME-ANIMATIONS-CORE-R008 — Fade an animation in or out over time

import { getAnimationState, setAnimationState, AnimationState } from './state.js';

/** Fade direction. */
export type FadeDirection = 'in' | 'out';

/** Fade configuration. */
export interface FadeConfig {
  /** Target blend weight (0 = fully out, 1 = fully in). */
  targetWeight: number;
  /** Fade duration in milliseconds. */
  durationMs: number;
  /** Start time of the fade (performance.now() at start). */
  startTime: number;
  /** Previous blend weight before fade started. */
  startWeight: number;
  /** Current blend weight during fade. */
  currentWeight: number;
}

const fadeRegistry = new Map<string, FadeConfig>();

/**
 * Start a fade for a character's animation blend weight.
 * @param characterId — the character identifier
 * @param direction — fade in or out
 * @param durationMs — fade duration in milliseconds
 * @returns the fade config
 */
export function startFade(
  characterId: string,
  direction: FadeDirection,
  durationMs: number,
): FadeConfig {
  const state = getAnimationState(characterId);
  const startWeight = state?.currentAnimation ? 1.0 : 0.0;
  const targetWeight = direction === 'in' ? 1.0 : 0.0;

  const config: FadeConfig = {
    targetWeight,
    durationMs,
    startTime: performance.now(),
    startWeight,
    currentWeight: startWeight,
  };

  fadeRegistry.set(characterId, config);
  setAnimationState(characterId, state?.currentAnimation ?? null, AnimationState.Blending, state?.playhead ?? 0);
  return config;
}

/**
 * Tick the fade for a character.
 * Updates blend weight based on elapsed time.
 * @param characterId — the character identifier
 * @returns the current blend weight (0-1), or 0 if no fade is active
 */
export function tickFade(characterId: string): number {
  const config = fadeRegistry.get(characterId);
  if (!config) return 1.0;

  const elapsed = performance.now() - config.startTime;
  const progress = Math.min(elapsed / config.durationMs, 1);

  // Linear interpolation from startWeight to targetWeight
  config.currentWeight = config.startWeight + (config.targetWeight - config.startWeight) * progress;

  if (progress >= 1.0) {
    fadeRegistry.delete(characterId);
    const state = getAnimationState(characterId);
    if (state) {
      setAnimationState(
        characterId,
        state.currentAnimation,
        config.targetWeight > 0 ? AnimationState.Playing : AnimationState.Stopped,
        state.playhead,
      );
    }
    return config.currentWeight;
  }

  return config.currentWeight;
}

/**
 * Cancel a fade for a character.
 * @param characterId — the character identifier
 */
export function cancelFade(characterId: string): void {
  fadeRegistry.delete(characterId);
}

/**
 * Check if a character has an active fade.
 * @param characterId — the character identifier
 * @returns true if fading
 */
export function isFading(characterId: string): boolean {
  return fadeRegistry.has(characterId);
}
