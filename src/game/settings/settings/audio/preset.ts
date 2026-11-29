// GAME-SETTINGS-AUDIO-R008 — Audio preset application

import { setMasterVolume } from './master.js';
import { setMusicVolume } from './music.js';
import { setSfxVolume } from './sfx.js';
import { setVoiceVolume } from './voice.js';

/** Named audio presets the player can choose from. */
export const AudioPreset = {
  Default: 'default',
  Quiet: 'quiet',
  Loud: 'loud',
  Cinema: 'cinema',
} as const;
export type AudioPreset = (typeof AudioPreset)[keyof typeof AudioPreset];

/** Preset values: { master, music, sfx, voice } — all 0.0-1.0. */
const PRESETS: Record<AudioPreset, { master: number; music: number; sfx: number; voice: number }> = {
  [AudioPreset.Default]: { master: 1.0, music: 0.8, sfx: 1.0, voice: 0.9 },
  [AudioPreset.Quiet]: { master: 0.5, music: 0.4, sfx: 0.6, voice: 0.7 },
  [AudioPreset.Loud]: { master: 1.0, music: 1.0, sfx: 1.0, voice: 1.0 },
  [AudioPreset.Cinema]: { master: 1.0, music: 1.0, sfx: 0.5, voice: 1.0 },
};

/**
 * Apply a named audio preset, overwriting all channel volumes.
 */
export function applyAudioPreset(preset: AudioPreset): void {
  const values = PRESETS[preset];
  if (!values) {
    throw new Error(`Unknown audio preset: ${preset}`);
  }
  setMasterVolume(values.master);
  setMusicVolume(values.music);
  setSfxVolume(values.sfx);
  setVoiceVolume(values.voice);
}
