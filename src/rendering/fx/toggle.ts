// GAME-RENDERING-FX-R008 — Effect toggle
// Toggle individual post-processing effects on and off.

import type { EffectFlags } from './combine.js';

const DEFAULT_FLAGS: EffectFlags = {
  bloom: true,
  motionBlur: true,
  dof: true,
  colorGrading: true,
  vignette: true,
  chromaticAberration: true,
};

/** Current effect toggle state. */
let _flags: EffectFlags = { ...DEFAULT_FLAGS };

/** Available effect keys. */
const EFFECT_KEYS = Object.keys(DEFAULT_FLAGS) as (keyof EffectFlags)[];

/**
 * Toggle a specific effect.
 * @param effect - Effect name.
 * @param enabled - Whether to enable or disable.
 */
export function toggleEffect(effect: keyof EffectFlags, enabled: boolean): void {
  if (EFFECT_KEYS.includes(effect)) {
    _flags[effect] = enabled;
  }
}

/**
 * Toggle a specific effect on.
 * @param effect - Effect name.
 */
export function enableEffect(effect: keyof EffectFlags): void {
  toggleEffect(effect, true);
}

/**
 * Toggle a specific effect off.
 * @param effect - Effect name.
 */
export function disableEffect(effect: keyof EffectFlags): void {
  toggleEffect(effect, false);
}

/**
 * Get whether an effect is enabled.
 * @param effect - Effect name.
 * @returns True if enabled.
 */
export function isEffectEnabled(effect: keyof EffectFlags): boolean {
  return _flags[effect] ?? false;
}

/**
 * Get the current effect toggle state.
 */
export function getEffectFlags(): EffectFlags {
  return { ..._flags };
}

/**
 * Set all effect states at once.
 */
export function setEffectFlags(flags: EffectFlags): void {
  _flags = { ...flags };
}

/**
 * Reset all effects to defaults.
 */
export function resetEffects(): void {
  _flags = { ...DEFAULT_FLAGS };
}

/**
 * Get the list of effect names.
 */
export function getEffectNames(): string[] {
  return EFFECT_KEYS.map(String);
}
