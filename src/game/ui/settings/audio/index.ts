// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Audio settings public API

export {
  createMasterVolume,
  type MasterVolumeState,
  DEFAULT_MASTER_VOLUME,
} from './master.js';

export {
  createMusicVolume,
  type MusicVolumeState,
  DEFAULT_MUSIC_VOLUME,
} from './music.js';

export {
  createSfxVolume,
  type SfxVolumeState,
  DEFAULT_SFX_VOLUME,
} from './sfx.js';

export {
  playTestSound,
  type TestSoundResult,
  type AudioChannel,
} from './test.js';

export {
  type AudioPreferences,
  type SaveResult,
  DEFAULT_AUDIO_PREFERENCES,
  getAudioPreferences,
  setAudioPreference,
  saveAudioPreferences,
  loadAudioPreferences,
  restoreSavedPreferences,
} from './save.js';
