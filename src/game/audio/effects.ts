// CITY-AUDIO-R004 — Gunshot and sound effect playback

import {
  getAudioContext,
  getMasterGain,
  getBuffer,
} from './init.js';
import type { AudioPosition, AudioResult } from './types.js';

/**
 * Play a sound effect at a 3D position.
 * Uses a PannerNode for spatial positioning and plays once.
 * @param bufferName — name of the audio buffer to play
 * @param position — 3D position of the sound source
 * @returns success or error
 */
export function playSoundAt(
  bufferName: string,
  position: AudioPosition,
): AudioResult<void> {
  const ctx = getAudioContext();
  const masterGain = getMasterGain();
  if (!ctx || !masterGain) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const buffer = getBuffer(bufferName);
  if (!buffer) {
    return { ok: false, error: `Sound buffer not found: ${bufferName}` };
  }

  try {
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.positionX.value = position.x;
    panner.positionY.value = position.y;
    panner.positionZ.value = position.z;

    source.connect(panner);
    panner.connect(masterGain);

    source.start(0);

    // Clean up after playback completes
    source.onended = () => {
      source.disconnect();
      panner.disconnect();
    };

    return { ok: true, value: undefined };
  } catch (err) {
    return { ok: false, error: `Failed to play sound: ${err}` };
  }
}

/**
 * Play a sound effect at the camera position (no spatial positioning).
 * @param bufferName — name of the audio buffer to play
 * @returns success or error
 */
export function playSound(bufferName: string): AudioResult<void> {
  const ctx = getAudioContext();
  const masterGain = getMasterGain();
  if (!ctx || !masterGain) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const buffer = getBuffer(bufferName);
  if (!buffer) {
    return { ok: false, error: `Sound buffer not found: ${bufferName}` };
  }

  try {
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    source.connect(masterGain);
    source.start(0);

    source.onended = () => {
      source.disconnect();
    };

    return { ok: true, value: undefined };
  } catch (err) {
    return { ok: false, error: `Failed to play sound: ${err}` };
  }
}

/**
 * Play a gunshot sound at a given 3D position.
 * Convenience wrapper around playSoundAt.
 * @param position — 3D position of the gunshot
 * @returns success or error
 */
export function playGunshot(position: AudioPosition): AudioResult<void> {
  return playSoundAt('gunshot', position);
}
