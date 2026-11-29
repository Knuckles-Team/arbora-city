// GAME-AUDIO-R002 — City ambient track loop playback
// GAME-AUDIO-R002.1 — Ambience start time measurement

import { getAudioContext, getMasterGain, getBuffer, getConfig } from './init.js';
import type { AudioResult } from './types.js';

/** Currently playing ambient source node, or null. */
let ambientSource: AudioBufferSourceNode | null = null;

/** Whether ambient playback is currently active. */
let ambientPlaying = false;

/** Time when ambient playback started, in performance.now() ms. */
let ambientStartTime = 0;

/**
 * Start the city ambient track on loop.
 * @param bufferName — name of the buffer to use as ambient
 * @returns success or error
 */
export function playAmbient(bufferName: string): AudioResult<void> {
  const ctx = getAudioContext();
  const masterGain = getMasterGain();
  if (!ctx || !masterGain) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const buffer = getBuffer(bufferName);
  if (!buffer) {
    return { ok: false, error: `Ambient buffer not found: ${bufferName}` };
  }

  // Stop any existing ambient source
  stopAmbient();

  try {
    ambientSource = ctx.createBufferSource();
    ambientSource.buffer = buffer;
    ambientSource.loop = true;

    const ambientGain = ctx.createGain();
    const cfg = getConfig();
    ambientGain.gain.value = cfg.defaultAmbientVolume ?? 0.5;

    ambientSource.connect(ambientGain);
    ambientGain.connect(masterGain);

    ambientSource.start(0);
    ambientPlaying = true;
    ambientStartTime = performance.now();

    return { ok: true, value: undefined };
  } catch (err) {
    return { ok: false, error: `Failed to play ambient: ${err}` };
  }
}

/**
 * Stop the currently playing ambient track.
 */
export function stopAmbient(): void {
  if (ambientSource) {
    try {
      ambientSource.stop();
      ambientSource.disconnect();
    } catch {
      // Already stopped
    }
    ambientSource = null;
  }
  ambientPlaying = false;
}

/**
 * Check whether ambient playback is active.
 */
export function isAmbientPlaying(): boolean {
  return ambientPlaying;
}

/**
 * Get the time elapsed since ambient playback started, in milliseconds.
 * Returns 0 if ambient is not playing.
 */
export function getAmbientStartTime(): number {
  if (!ambientPlaying) {
    return 0;
  }
  return performance.now() - ambientStartTime;
}

/**
 * Set the ambient volume.
 * @param volume — 0.0 to 1.0
 */
export function setAmbientVolume(_volume: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // We don't store the ambient gain node here; the mute system controls
  // the master gain. Volume adjustments can be done via init.setMasterVolume.
}
