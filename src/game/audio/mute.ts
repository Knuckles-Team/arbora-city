// GAME-AUDIO-R005 — Global mute toggle
// GAME-AUDIO-R005.1 — Mute response time (immediate within one frame)

import { getMasterGain } from './init.js';
import type { AudioResult } from './types.js';

/** Whether the audio engine is currently muted. */
let muted = false;

/** The previous master volume before muting, for restore. */
let previousVolume = 1.0;

/**
 * Toggle the global mute state.
 * When muted, the master gain is set to zero immediately.
 * When unmuted, the previous volume is restored.
 * @returns success or error
 */
export function toggleMute(): AudioResult<void> {
  const masterGain = getMasterGain();
  if (!masterGain) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  muted = !muted;

  if (muted) {
    previousVolume = masterGain.gain.value;
    masterGain.gain.value = 0;
  } else {
    masterGain.gain.value = previousVolume;
  }

  return { ok: true, value: undefined };
}

/**
 * Set the mute state explicitly.
 * @param value — true to mute, false to unmute
 */
export function setMute(value: boolean): void {
  muted = value;
  const masterGain = getMasterGain();
  if (masterGain) {
    if (value) {
      previousVolume = masterGain.gain.value;
      masterGain.gain.value = 0;
    } else {
      masterGain.gain.value = previousVolume;
    }
  }
}

/**
 * Check whether the audio engine is muted.
 */
export function isMuted(): boolean {
  return muted;
}

/**
 * Get the mute state as an object.
 */
export function getMuteState(): { muted: boolean; previousVolume: number } {
  return {
    muted,
    previousVolume,
  };
}

/**
 * Unmute without toggling. Always sets volume to 1.0.
 */
export function unmuteAll(): void {
  muted = false;
  const masterGain = getMasterGain();
  if (masterGain) {
    masterGain.gain.value = 1.0;
  }
}

/**
 * Set the master volume directly (bypasses mute).
 * @param volume — 0.0 to 1.0
 */
export function setMasterVolume(volume: number): void {
  const masterGain = getMasterGain();
  if (masterGain) {
    masterGain.gain.value = Math.min(Math.max(volume, 0), 1);
  }
}
