// <CITY-AVATAR-R015>
// Video settings public API

export {
  createResolutionSelector,
  type Resolution,
  type ResolutionState,
  AVAILABLE_RESOLUTIONS,
  findBestResolution,
} from './resolution.js';

export {
  createQualitySelector,
  type GraphicsQuality,
  type QualityPreset,
  type GraphicsSettings,
  type QualityState,
  QUALITY_PRESETS,
} from './quality.js';

export {
  createFullscreenToggle,
  type FullscreenState,
} from './fullscreen.js';

export {
  createFovSlider,
  DEFAULT_FOV,
  MIN_FOV,
  MAX_FOV,
  type FovState,
} from './fov.js';

export {
  type VideoPreferences,
  type SaveResult,
  DEFAULT_VIDEO_PREFERENCES,
  getVideoPreferences,
  setVideoPreference,
  saveVideoPreferences,
  loadVideoPreferences,
  restoreSavedPreferences,
} from './save.js';
