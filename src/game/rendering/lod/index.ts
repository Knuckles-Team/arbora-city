// GAME-RENDERING-LOD — Level of detail public API

export { LODLevel, LODDefinition, defineLODLevels, defineStandardLOD, getLODDefinition, getAllLODDefinitions, getLODLevel } from './define.js';
export { LODState, selectLODLevel, switchLOD, needsLODSwitch, switchLODBatch } from './switch.js';
export { LODDistances, setLODDistances, getLODDistances, getFullLODDistances, setFullLODDistances } from './distances.js';
export { LODFadeState, startLODFade, updateLODFades, getLODFadeOpacity, getFadeState, isFading, clearFades } from './fade.js';
