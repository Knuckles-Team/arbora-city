// src/rendering/index.ts — Master rendering public API
// Combines all rendering subsystems into a single export.

// === FX (post-processing effects) ===
// Note: getAvailableEffects also exported from post-pipeline; use explicit exports below.
export { applyBloomEffect, applyBloomToBuffer } from './fx/bloom.js';
export { applyMotionBlurEffect, applyMotionBlurToBuffer, velocityFromRotationDelta } from './fx/blur.js';
export { applyDOFEffect, applyDOFToBuffer } from './fx/dof.js';
export { applyColorGrading, applyColorGradingToBuffer } from './fx/grading.js';
export { applyVignette, applyVignetteToBuffer } from './fx/vignette.js';
export { applyChromaticAberration, applyChromaticAberrationToBuffer } from './fx/aberration.js';
export { type EffectFlags, type EffectResult, setAllEffects, getEffectFlags, applyAllEffects, getAvailableEffects } from './fx/combine.js';
export { toggleEffect, enableEffect, disableEffect, isEffectEnabled, setEffectFlags, resetEffects, getEffectNames } from './fx/toggle.js';
export { setBloomIntensity, getBloomIntensity, getBloomIntensityConfig } from './bloom/intensity.js';

// === LOD (level of detail) ===
export * from './lod/index.js';

// === Motion blur ===
export * from './motion-blur/index.js';

// === Particles (rendering) ===
export * from './particles/index.js';

// === Post-pipeline (order, configure, toggle, render) ===
export { definePipelineOrder, getDefaultOrder, getSortedEffects, insertEffect, removeEffect, getEffectAt, getEffectCount, type PostEffect, type OrderedEffect, type PipelineOrderConfig } from './post-pipeline/order.js';
export { configureEffect, getEffectConfig, getAllEffectConfigs, setPipelineResolution, getPipelineResolution, setMaxPasses, getPipelineConfig } from './post-pipeline/configure.js';
export { togglePipeline, toggleIndividualToggles, isPipelineEnabled, areIndividualTogglesEnabled, getPipelineToggleState, resetPipelineToggles } from './post-pipeline/toggle.js';
export { registerEffectRenderer, renderPipeline, getRegisteredEffectCount, getRegisteredEffectNames, unregisterEffect } from './post-pipeline/render.js';

// === Shadows ===
export * from './shadows/index.js';

// === Tone mapping ===
export * from './tone/index.js';

// === Vignette (standalone — also available via fx) ===
export { setVignetteIntensity, getVignetteIntensity, setVignetteIntensityRange, getVignetteIntensityConfig, applyVignetteToPixel, getVignetteStyle, setVignetteStyle, setVignetteSharpness, setVignetteAspectRatio, calculateVignetteFactor, getVignetteStyleConfig, setVignetteColor, getVignetteColor, applyVignetteColor, setVignetteColorPreset } from './vignette/index.js';

// === Individual effect subsystems ===
export * from './bloom/index.js';
export * from './color-grade/index.js';
export * from './depth-focus/index.js';
