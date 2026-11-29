// GAME-SETTINGS-AUDIO-R007 — Load audio settings from player preferences

import { setMasterVolume } from './master.js';
import { setMusicVolume } from './music.js';
import { setSfxVolume } from './sfx.js';
import { setVoiceVolume } from './voice.js';
import { setMuted } from './mute.js';
import type { StorageBackend } from '../video/save.js';
import { storage } from '../video/save.js';
import type { AudioSettingsSnapshot } from './save.js';

/**
 * Load previously-saved audio settings and apply them.
 * Returns the loaded snapshot, or null if nothing was stored.
 */
export function loadAudioSettings(): AudioSettingsSnapshot | null {
  const raw = storage?.getItem('game-audio-settings');
  if (!raw) return null;

  let parsed: AudioSettingsSnapshot;
  try {
    parsed = JSON.parse(raw) as AudioSettingsSnapshot;
  } catch {
    return null;
  }

  setMasterVolume(parsed.master);
  setMusicVolume(parsed.music);
  setSfxVolume(parsed.sfx);
  setVoiceVolume(parsed.voice);
  setMuted(parsed.muted);

  return parsed;
}
