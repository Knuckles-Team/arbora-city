// <GAME-ENVIRONMENT-SEASONS-R002>
// Summer season configuration

import { type SeasonConfig, type SeasonType } from '../types.js';

/** Summer season configuration with bright lighting and warm tones. */
export const SUMMER_CONFIG: SeasonConfig = {
  type: 'summer',
  foliageTint: { r: 0.2, g: 0.55, b: 0.1, a: 0.2 },
  greenness: 0.95,
  terrainColor: { r: 0.6, g: 0.55, b: 0.3 },
  brightness: 1.3,
};

/** Summer season type identifier. */
export const SUMMER_SEASON: SeasonType = 'summer';

/**
 * Creates a summer season state.
 */
export function createSummerSeason(): SeasonConfig {
  return { ...SUMMER_CONFIG };
}
