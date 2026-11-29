// <GAME-ENVIRONMENT-SEASONS-R005>
// Season transition system

import { SeasonConfig, SeasonType } from '../types.js';
import { SPRING_CONFIG, SUMMER_CONFIG, AUTUMN_CONFIG, WINTER_CONFIG } from './spring.js';
import { createSummerSeason } from './summer.js';
import { createAutumnSeason } from './autumn.js';
import { createWinterSeason } from './winter.js';

/** Ordered list of seasons for sequential transition. */
const SEASON_ORDER: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];

/** All season configuration maps by type. */
const SEASON_MAP: Record<SeasonType, SeasonConfig> = {
  spring: SPRING_CONFIG,
  summer: createSummerSeason(),
  autumn: createAutumnSeason(),
  winter: createWinterSeason(),
};

/**
 * Transition from one season to another, returning the target config.
 * @param current - The current active season type.
 * @returns The target season configuration.
 */
export function transitionToSeason(current: SeasonType): SeasonConfig {
  const index = SEASON_ORDER.indexOf(current);
  const nextIndex = (index + 1) % SEASON_ORDER.length;
  return { ...SEASON_MAP[SEASON_ORDER[nextIndex]] };
}

/**
 * Interpolates between two season configs for smooth visual transition.
 * @param from - Source season config.
 * @param to - Target season config.
 * @param t - Interpolation factor [0, 1].
 */
export function interpolateSeasons(from: SeasonConfig, to: SeasonConfig, t: number): SeasonConfig {
  const clampedT = Math.max(0, Math.min(1, t));
  return {
    type: clampedT < 0.5 ? from.type : to.type,
    foliageTint: lerpColor(from.foliageTint, to.foliageTint, clampedT),
    greenness: from.greenness + (to.greenness - from.greenness) * clampedT,
    terrainColor: lerpColor(from.terrainColor, to.terrainColor, clampedT),
    brightness: from.brightness + (to.brightness - from.brightness) * clampedT,
  };
}

/**
 * Returns the next season in the sequence.
 * @param current - The current season type.
 */
export function getNextSeason(current: SeasonType): SeasonType {
  const index = SEASON_ORDER.indexOf(current);
  return SEASON_ORDER[(index + 1) % SEASON_ORDER.length];
}

function lerpColor(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }, t: number): { r: number; g: number; b: number } {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}
