// GAME-AUDIO-R004 — Vehicle engine sound with volume scaling

import {
  getAudioContext,
  getMasterGain,
  getBuffer,
} from './init.js';
import { type AudioResult, type EngineSoundState } from './types.js';

/** Currently active engine sound state. */
let engineState: EngineSoundState | null = null;

/**
 * Start the vehicle engine sound.
 * @param bufferName — name of the engine audio buffer
 * @returns success or error
 */
export function playEngine(bufferName: string): AudioResult<void> {
  const ctx = getAudioContext();
  const masterGain = getMasterGain();
  if (!ctx || !masterGain) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const buffer = getBuffer(bufferName);
  if (!buffer) {
    return { ok: false, error: `Engine buffer not found: ${bufferName}` };
  }

  stopEngine();

  try {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0; // Start silent, volume scales with speed

    source.connect(gainNode);
    gainNode.connect(masterGain);

    source.start(0);

    engineState = {
      playing: true,
      gainNode,
      volume: 0,
    };

    return { ok: true, value: undefined };
  } catch (err) {
    return { ok: false, error: `Failed to play engine sound: ${err}` };
  }
}

/**
 * Update the engine sound volume based on vehicle speed.
 * The gain is clamped between 0 and 1.
 * @param speed — current vehicle speed (0 to maxSpeed)
 * @param maxSpeed — maximum vehicle speed for scaling
 */
export function updateEngineVolume(speed: number, maxSpeed: number = 200): void {
  if (!engineState || !engineState.playing) return;

  const ratio = Math.min(Math.max(speed / maxSpeed, 0), 1);
  engineState.volume = ratio;
  if (engineState.gainNode) {
    engineState.gainNode.gain.value = ratio;
  }
}

/**
 * Stop the vehicle engine sound.
 */
export function stopEngine(): void {
  if (engineState) {
    try {
      engineState.gainNode.gain.value = 0;
    } catch {
      // Ignore
    }
    engineState = null;
  }
}

/**
 * Check whether an engine sound is currently playing.
 */
export function isEnginePlaying(): boolean {
  return engineState !== null && engineState.playing;
}

/**
 * Get the current engine volume (0 to 1).
 */
export function getEngineVolume(): number {
  return engineState?.volume ?? 0;
}
