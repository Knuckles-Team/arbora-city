// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Audio settings public API

export {
  createMasterVolume,
  MasterVolumeState,
  DEFAULT_MASTER_VOLUME,
} from './master.ts';

export {
  createMusicVolume,
  MusicVolumeState,
  DEFAULT_MUSIC_VOLUME,
} from './music.ts';

export {
  createSfxVolume,
  SfxVolumeState,
  DEFAULT_SFX_VOLUME,
} from './sfx.ts';

export {
  playTestSound,
  TestSoundResult,
  AudioChannel,
} from './test.ts';

export {
  AudioPreferences,
  SaveResult,
  DEFAULT_AUDIO_PREFERENCES,
  getAudioPreferences,
  setAudioPreference,
  saveAudioPreferences,
  loadAudioPreferences,
  restoreSavedPreferences,
} from './save.ts';
