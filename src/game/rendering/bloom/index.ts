// GAME-RENDERING-BLOOM — Bloom post-processing public API

export { type BloomIntensityConfig, setBloomIntensity, getBloomIntensity, setBloomIntensityRange, getBloomIntensityConfig } from './intensity.js';
export { type BloomThresholdConfig, setBloomThreshold, setSoftThreshold, getBloomThreshold, evaluateBloom } from './threshold.js';
export { type BloomColor, setBloomColor, setBloomColorFromArray, setBloomColorFromHex, getBloomColor, applyBloomColor, getBloomColorNormalized } from './color.js';
export { type BloomRegion, calculateBloomRegion, calculateTotalBloomArea, blendBloomRegions, createBloomKernel } from './area.js';
