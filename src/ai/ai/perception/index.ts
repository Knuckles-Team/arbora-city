// AI Perception — Public API

export { detectPlayerVisually, getAllVisibleEntities, type DetectableEntity } from './visual.js';
export { detectPlayerAuditorily, findLoudestSound, type SoundEvent } from './auditory.js';
export { setPerceptionRange, isInPerceptionRange, type PerceptionRangeConfig } from './range.js';
export { checkLineOfSight, type Obstacle, type Vec3 } from './los.js';
export { applyFogOfWar, getDiscoveredAreas, getVisibleAreas, type FogOfWarState, type FogOfWarArea } from './fog.js';
export { type PerceptionType, type PerceptionRange, type AiPerceptionOptions, type DetectedEntity, type PerceptionConfig, type LineOfSightResult } from './types.js';
