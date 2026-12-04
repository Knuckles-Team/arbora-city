// CITY-COMBAT-R010.8 — Blend the reload animation per weapon type

import { setAnimationState, AnimationState } from '../core/index.js';

import { dsin } from '../../../engine/arch/detmath'
/** Weapon-type specific reload parameters. */
export interface WeaponReloadConfig {
  /** Weapon type category. */
  type: 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'sniper';
  /** Reload animation duration in seconds. */
  duration: number;
  /** Reload duration variance (+/-) for variety. */
  variance: number;
  /** Number of magazine cycles. */
  cycles: number;
}

/** Default reload configs per weapon type. */
const DEFAULT_RELOAD_CONFIGS: Record<string, WeaponReloadConfig> = {
  pistol:    { type: 'pistol',    duration: 1.2,  variance: 0.1, cycles: 1 },
  smg:       { type: 'smg',       duration: 1.4,  variance: 0.15, cycles: 1 },
  shotgun:   { type: 'shotgun',   duration: 2.0,  variance: 0.2, cycles: 1 },
  rifle:     { type: 'rifle',     duration: 2.5,  variance: 0.2, cycles: 1 },
  sniper:    { type: 'sniper',    duration: 3.0,  variance: 0.3, cycles: 1 },
};

/**
 * Get the reload config for a weapon type.
 * @param weaponType — the weapon type category
 * @returns the reload config
 */
export function getReloadConfig(weaponType: string): WeaponReloadConfig {
  return DEFAULT_RELOAD_CONFIGS[weaponType] ?? DEFAULT_RELOAD_CONFIGS.pistol;
}

/**
 * Blend the reload animation based on weapon type.
 * Returns the blend weight to apply during reload.
 * @param weaponType — the weapon type
 * @param progress — current reload progress (0-1)
 * @returns blend weight for the current weapon type
 */
export function blendReload(
  weaponType: string,
  progress: number,
): number {
  const config = getReloadConfig(weaponType);
  // Apply type-specific smoothing curve
  // Slow start, fast middle, slow end
  const t = progress * (Math.PI - Math.PI * progress * 2); // smoothstep
  return dsin(t * Math.PI * config.cycles) * config.duration * 0.1;
}

/**
 * Tick the reload animation for a character.
 * Updates the playhead based on elapsed time.
 * @param characterId — the character identifier
 * @param weaponName — the weapon name
 * @param elapsed — elapsed time in seconds
 * @returns current playhead (0-1)
 */
export function tickReload(
  characterId: string,
  weaponName: string,
  elapsed: number,
): number {
  const config = getReloadConfig(weaponName);
  const totalDuration = config.duration + config.variance;
  const playhead = Math.min(elapsed / totalDuration, 1);

  setAnimationState(characterId, `reload_${weaponName}`, playhead >= 1 ? AnimationState.Stopped : AnimationState.Playing, playhead);

  return playhead;
}
