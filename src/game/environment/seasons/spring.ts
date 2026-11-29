// <GAME-ENVIRONMENT-SEASONS-R001>
// Spring season configuration

import { type SeasonConfig, type SeasonType } from '../types.js';

/** Spring season configuration with green vegetation and mild conditions. */
export const SPRING_CONFIG: SeasonConfig = {
  type: 'spring',
  foliageTint: { r: 0.3, g: 0.7, b: 0.2, a: 0.3 },
  greenness: 0.8,
  terrainColor: { r: 0.35, g: 0.5, b: 0.2 },
  brightness: 1.0,
};

/** Spring season type identifier. */
export const SPRING_SEASON: SeasonType = 'spring';

/**
 * Creates a spring season state.
 */
export function createSpringSeason(): SeasonConfig {
  return { ...SPRING_CONFIG };
}
