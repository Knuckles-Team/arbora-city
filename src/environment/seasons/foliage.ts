// <GAME-ENVIRONMENT-SEASONS-R006>
// Foliage color change by season

import { SeasonConfig, Color3 } from '../types.js';
import { SPRING_CONFIG, SUMMER_CONFIG, AUTUMN_CONFIG, WINTER_CONFIG } from './spring.js';
import { createSummerSeason } from './summer.js';
import { createAutumnSeason } from './autumn.js';
import { createWinterSeason } from './winter.js';

/** Map of season type to foliage tint. */
const FOLIAGE_MAP: Record<string, Color3> = {
  spring: SPRING_CONFIG.foliageTint,
  summer: createSummerSeason().foliageTint,
  autumn: createAutumnSeason().foliageTint,
  winter: createWinterSeason().foliageTint,
};

/** Default foliage color used when no season is active. */
const DEFAULT_FOLIAGE: Color3 = { r: 0.2, g: 0.5, b: 0.15 };

/**
 * Gets the foliage tint color for a given season.
 * @param season - The season type.
 * @returns The foliage tint color.
 */
export function getFoliageColor(season: string): Color3 {
  return { ...FOLIAGE_MAP[season] ?? DEFAULT_FOLIAGE };
}

/**
 * Applies foliage color changes for a season to a list of material colors.
 * @param season - The active season.
 * @param baseColors - Array of base material colors to tint.
 * @returns Array of tinted colors.
 */
export function applyFoliageColors(season: string, baseColors: Color3[]): Color3[] {
  const tint = FOLIAGE_MAP[season] ?? DEFAULT_FOLIAGE;
  return baseColors.map((color) => ({
    r: Math.max(0, Math.min(1, color.r + tint.r * tint.a)),
    g: Math.max(0, Math.min(1, color.g + tint.g * tint.a)),
    b: Math.max(0, Math.min(1, color.b + tint.b * tint.a)),
  }));
}
