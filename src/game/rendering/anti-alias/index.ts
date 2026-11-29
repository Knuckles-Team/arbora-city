// GAME-RENDERING-AA — Anti-aliasing public API

export { AAType, type AATypeConfig, getAAType, setAAType, applyDefaultAAType } from './type.js';
export { applyAA } from './apply.js';
export { startFrame, getFrameStats, getAverageStats, getHitRate } from './monitor.js';
