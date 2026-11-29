// GAME-ANIMATIONS-CORE-R003 — Blend between animations

import { setAnimationState, AnimationState, getAnimationState } from './state.js';

/** Blend configuration between two animations. */
export interface BlendConfig {
  /** From animation name. */
  fromAnimation: string;
  /** To animation name. */
  toAnimation: string;
  /** Blend duration in milliseconds. */
  durationMs: number;
  /** Start time. */
  startTime: number;
  /** Current blend weight (0 = from, 1 = to). */
  weight: number;
}

const blendStates = new Map<string, BlendConfig>();

/**
 * Start blending from one animation to another.
 * @param characterId — the character identifier
 * @param toAnimation — the target animation
 * @param durationMs — blend duration in ms
 * @returns blend config
 */
export function startBlend(
  characterId: string,
  toAnimation: string,
  durationMs: number,
): BlendConfig {
  const state = getAnimationState(characterId);
  const fromAnimation = state?.currentAnimation ?? 'idle';

  const config: BlendConfig = {
    fromAnimation,
    toAnimation,
    durationMs,
    startTime: performance.now(),
    weight: 0,
  };

  blendStates.set(characterId, config);
  setAnimationState(characterId, toAnimation, AnimationState.Blending, state?.playhead ?? 0);
  return config;
}

/**
 * Tick blend state.
 * Updates the blend weight based on elapsed time.
 * @param characterId — the character identifier
 * @returns current blend weight (0-1), or 1 if blend is complete
 */
export function tickBlend(characterId: string): number {
  const config = blendStates.get(characterId);
  if (!config) return 1;

  const elapsed = performance.now() - config.startTime;
  const progress = Math.min(elapsed / config.durationMs, 1);

  config.weight = progress;

  if (progress >= 1) {
    blendStates.delete(characterId);
    setAnimationState(characterId, config.toAnimation, AnimationState.Playing, getAnimationState(characterId)?.playhead ?? 0);
    return 1;
  }

  return config.weight;
}

/**
 * Get current blend weight.
 * @param characterId — the character identifier
 * @returns blend weight or 1 if no blend active
 */
export function getBlendWeight(characterId: string): number {
  const config = blendStates.get(characterId);
  return config?.weight ?? 1;
}
