// <GAME-ENVIRONMENT-SEASONS-R003>
// Autumn season configuration

import { type SeasonConfig, type SeasonType } from '../types.js';

/** Autumn season configuration with orange foliage and reduced greenness. */
export const AUTUMN_CONFIG: SeasonConfig = {
  type: 'autumn',
  foliageTint: { r: 0.7, g: 0.35, b: 0.1, a: 0.4 },
  greenness: 0.3,
  terrainColor: { r: 0.45, g: 0.3, b: 0.15 },
  brightness: 0.85,
};

/** Autumn season type identifier. */
export const AUTUMN_SEASON: SeasonType = 'autumn';

/**
 * Creates an autumn season state.
 */
export function createAutumnSeason(): SeasonConfig {
  return { ...AUTUMN_CONFIG };
}
