// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Video settings public API

export {
  createResolutionSelector,
  Resolution,
  ResolutionState,
  AVAILABLE_RESOLUTIONS,
  findBestResolution,
} from './resolution.ts';

export {
  createQualitySelector,
  GraphicsQuality,
  QualityPreset,
  GraphicsSettings,
  QualityState,
  QUALITY_PRESETS,
} from './quality.ts';

export {
  createFullscreenToggle,
  FullscreenState,
} from './fullscreen.ts';

export {
  createFovSlider,
  DEFAULT_FOV,
  MIN_FOV,
  MAX_FOV,
  FovState,
} from './fov.ts';

export {
  VideoPreferences,
  SaveResult,
  DEFAULT_VIDEO_PREFERENCES,
  getVideoPreferences,
  setVideoPreference,
  saveVideoPreferences,
  loadVideoPreferences,
  restoreSavedPreferences,
} from './save.ts';
