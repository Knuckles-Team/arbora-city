// GAME-RENDERING-LOD — Level of detail public API

export { type LODLevel, type LODDefinition, defineLODLevels, defineStandardLOD, getLODDefinition, getAllLODDefinitions, getLODLevel } from './define.js';
export { type LODState, selectLODLevel, switchLOD, needsLODSwitch, switchLODBatch } from './switch.js';
export { type LODDistances, setLODDistances, getLODDistances, getFullLODDistances, setFullLODDistances } from './distances.js';
export { type LODFadeState, startLODFade, updateLODFades, getLODFadeOpacity, getFadeState, isFading, clearFades } from './fade.js';
