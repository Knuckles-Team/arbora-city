// GAME-RENDERING-LOD — Level of detail public API

export { type LODLevel, type LODDefinition, defineLODLevels, defineStandardLOD, getLODDefinition, getAllLODDefinitions, getLODLevel } from './define.js';
export { type LODState, selectLODLevel, switchLOD, needsLODSwitch, switchLODBatch } from './switch.js';
export { type LODDistances, setLODDistances, getLODDistances, getFullLODDistances, setFullLODDistances } from './distances.js';
export {
  type LODFadeState,
  DEFAULT_FADE_MS,
  FADE_MIN_MS,
  FADE_MAX_MS,
  REDUCED_MOTION_MIN_MS,
  fadeLod,
  setReducedMotion,
  updateLODFades,
  getLODFadeOpacity,
  getFadeState,
  isFading,
  clearFades,
} from './fade.js';
