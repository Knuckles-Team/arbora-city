// GAME-SETTINGS-AUDIO-R001..R008 — Public API for audio settings module

export { setMasterVolume, getMasterVolume, onMasterVolumeChange } from './master.js';
export { setMusicVolume, getMusicVolume, onMusicVolumeChange } from './music.js';
export { setSfxVolume, getSfxVolume, onSfxVolumeChange } from './sfx.js';
export { setVoiceVolume, getVoiceVolume, onVoiceVolumeChange } from './voice.js';
export { toggleMute, setMuted, isMuted, onMuteChange } from './mute.js';
export { type AudioSettingsSnapshot, saveAudioSettings, setStorage } from './save.js';
export { loadAudioSettings } from './load.js';
export { AudioPreset, applyAudioPreset } from './preset.js';
