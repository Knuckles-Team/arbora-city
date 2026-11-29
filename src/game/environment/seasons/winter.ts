// <GAME-ENVIRONMENT-SEASONS-R004>
// Winter season configuration

import { type SeasonConfig, type SeasonType } from '../types.js';

/** Winter season configuration with snow, white terrain, and reduced lighting. */
export const WINTER_CONFIG: SeasonConfig = {
  type: 'winter',
  foliageTint: { r: 0.8, g: 0.85, b: 0.9, a: 0.5 },
  greenness: 0.05,
  terrainColor: { r: 0.9, g: 0.92, b: 0.95 },
  brightness: 0.6,
};

/** Winter season type identifier. */
export const WINTER_SEASON: SeasonType = 'winter';

/**
 * Creates a winter season state.
 */
export function createWinterSeason(): SeasonConfig {
  return { ...WINTER_CONFIG };
}
