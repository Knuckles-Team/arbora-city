// <GAME-ENVIRONMENT-SEASONS> — Season system public API

export { SPRING_CONFIG, SPRING_SEASON, createSpringSeason } from './spring.js';
export { SUMMER_CONFIG, SUMMER_SEASON, createSummerSeason } from './summer.js';
export { AUTUMN_CONFIG, AUTUMN_SEASON, createAutumnSeason } from './autumn.js';
export { WINTER_CONFIG, WINTER_SEASON, createWinterSeason } from './winter.js';
export { transitionToSeason, interpolateSeasons, getNextSeason } from './transition.js';
export { getFoliageColor, applyFoliageColors } from './foliage.js';
export { getGameplayModifiers, type SeasonGameplayModifiers } from './impact.js';
export type { SeasonConfig, SeasonType } from '../types.js';
