// GAME-RENDERING-BLOOM — Bloom post-processing public API

export { BloomIntensityConfig, setBloomIntensity, getBloomIntensity, setBloomIntensityRange, getBloomIntensityConfig } from './intensity.js';
export { BloomThresholdConfig, setBloomThreshold, setSoftThreshold, getBloomThreshold, evaluateBloom } from './threshold.js';
export { BloomColor, setBloomColor, setBloomColorFromArray, setBloomColorFromHex, getBloomColor, applyBloomColor, getBloomColorNormalized } from './color.js';
export { BloomRegion, calculateBloomRegion, calculateTotalBloomArea, blendBloomRegions, createBloomKernel } from './area.js';
