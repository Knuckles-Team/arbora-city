// GAME-ANIMATIONS-CORE-R007 — Loop an animation

import { AnimationState, getAnimationState, setAnimationState } from './state.js';

/** Loop configuration for a given animation clip. */
export interface LoopConfig {
  /** Whether the animation loops indefinitely. */
  looping: boolean;
  /** Number of loops remaining (undefined = infinite). */
  remainingLoops?: number;
  /** Duration of one loop cycle in seconds. */
  duration: number;
}

/** Default loop config. */
export const DEFAULT_LOOP_CONFIG: LoopConfig = {
  looping: false,
  duration: 1.0,
};

const loopConfigs = new Map<string, LoopConfig>();

/**
 * Set loop configuration for an animation clip.
 * @param animationId — the animation identifier
 * @param config — loop configuration
 */
export function setLoopConfig(animationId: string, config: LoopConfig): void {
  loopConfigs.set(animationId, { ...config });
}

/**
 * Get the loop config for an animation clip.
 * @param animationId — the animation identifier
 * @returns the config or default
 */
export function getLoopConfig(animationId: string): LoopConfig {
  return loopConfigs.get(animationId) ?? { ...DEFAULT_LOOP_CONFIG };
}

/**
 * Tick loop state for a character.
 * Increments loop count when playhead reaches 1 and the animation loops.
 * @param characterId — the character identifier
 * @param playhead — current normalized playhead (0-1)
 * @returns true if a loop boundary was crossed
 */
export function tickLoop(characterId: string, playhead: number): boolean {
  const state = getAnimationState(characterId);
  if (!state) return false;

  if (state.state !== AnimationState.Playing) return false;

  const config = getLoopConfig(state.currentAnimation ?? '');
  if (!config.looping) return false;

  if (playhead >= 1.0) {
    state.loops += 1;
    state.playhead = 0;

    if (config.remainingLoops !== undefined) {
      config.remainingLoops -= 1;
      if (config.remainingLoops <= 0) {
        config.looping = false;
        setAnimationState(characterId, state.currentAnimation, AnimationState.Stopped, 1);
        return true;
      }
    }
    return true;
  }
  return false;
}
