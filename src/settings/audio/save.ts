// GAME-SETTINGS-AUDIO-R006 — Save audio settings to player preferences

import { getMasterVolume } from './master.js';
import { getMusicVolume } from './music.js';
import { getSfxVolume } from './sfx.js';
import { getVoiceVolume } from './voice.js';
import { isMuted } from './mute.js';

import type { StorageBackend } from '../video/save.js';
import { storage as videoStorage, setStorage as setVideoStorage } from '../video/save.js';

/** Serializable snapshot of all audio settings. */
export interface AudioSettingsSnapshot {
  master: number;
  music: number;
  sfx: number;
  voice: number;
  muted: boolean;
}

/** Persistence storage for audio — shared with video settings. */
function getAudioStorage(): StorageBackend | null {
  return videoStorage;
}

/** Inject an alternative storage backend (useful for testing). */
export function setStorage(backend: StorageBackend): void {
  setVideoStorage(backend);
}

/** Save all audio settings to persistent storage. */
export function saveAudioSettings(): AudioSettingsSnapshot {
  const snapshot: AudioSettingsSnapshot = {
    master: getMasterVolume(),
    music: getMusicVolume(),
    sfx: getSfxVolume(),
    voice: getVoiceVolume(),
    muted: isMuted(),
  };

  const store = getAudioStorage();
  if (store) {
    store.setItem('game-audio-settings', JSON.stringify(snapshot));
  }

  return snapshot;
}
