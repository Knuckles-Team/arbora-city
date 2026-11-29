// GAME-SETTINGS-VIDEO-R001..R008 — Public API for video settings module

export { QualityPreset, type QualitySettings, setQuality, setQualityOverride, getQuality, onQualityChange } from './quality.js';
export { type Resolution, PRESET_RESOLUTIONS, setResolution, setPresetResolution, setScaling, getResolution, getScaling, onResolutionChange } from './resolution.js';
export { toggleFullscreen, setFullscreen, isFullscreen, onFullscreenChange } from './fullscreen.js';
export { setRenderDistance, getRenderDistance, onRenderDistanceChange } from './distance.js';
export { ShadowMode, toggleShadows, setShadowMode, getShadowMode, areShadowsEnabled, onShadowChange } from './shadows.js';
export { AntiAliasMode, toggleAntiAlias, setAaMode, getAaMode, isAntiAliasEnabled, onAaChange } from './aa.js';
export { type VideoSettingsSnapshot, saveVideoSettings, setStorage } from './save.js';
export { loadVideoSettings } from './load.js';
