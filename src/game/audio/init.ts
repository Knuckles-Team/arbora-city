// GAME-AUDIO-R001 — Audio engine initialization and buffer pool management
// GAME-AUDIO-R001.1 — Missing asset error handling

import { type AudioConfig, type AudioBufferEntry, DEFAULT_AUDIO_CONFIG, type AudioResult } from './types.js';

/** Decoded audio buffer pool keyed by name. */
const bufferPool = new Map<string, AudioBuffer>();

/** Web Audio API context shared across all audio modules. */
let audioContext: AudioContext | null = null;

/** Master gain node controlling global volume. */
let masterGain: GainNode | null = null;

/** Current audio configuration. */
let config: AudioConfig = { ...DEFAULT_AUDIO_CONFIG };

/**
 * Initialize the audio engine.
 * Creates the Web Audio context and decodes all configured audio files.
 * @param configOverride — optional overrides to the default config
 * @returns success or error with reason
 */
export function initAudio(configOverride?: Partial<AudioConfig>): AudioResult<void> {
  try {
    if (typeof AudioContext === 'undefined') {
      return { ok: false, error: 'Web Audio API not available' };
    }

    audioContext = new AudioContext();
    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);

    config = { ...DEFAULT_AUDIO_CONFIG, ...configOverride };

    if (masterGain) {
      masterGain.gain.value = config.masterVolume;
    }

    // Audio files are loaded on demand via loadAudioFile;
    // the buffer pool is populated lazily.
    return { ok: true, value: undefined };
  } catch (err) {
    return { ok: false, error: `Audio initialization failed: ${err}` };
  }
}

/**
 * Load a single audio file and decode it into the buffer pool.
 * Missing files are logged and do not crash the engine.
 * @param name — identifier for the audio file
 * @param path — file path to decode
 * @returns success or error
 */
export async function loadAudioFile(
  name: string,
  path: string,
): Promise<AudioResult<AudioBufferEntry>> {
  if (!audioContext) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  try {
    const response = await fetch(path);
    if (!response.ok) {
      // GAME-AUDIO-R001.1 — Missing asset: log and continue
      console.warn(`[Audio] Missing asset: ${path} (HTTP ${response.status}), skipping.`);
      return { ok: false, error: `Asset not found: ${path}` };
    }

    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    bufferPool.set(name, audioBuffer);
    return {
      ok: true,
      value: {
        name,
        buffer: audioBuffer,
        duration: audioBuffer.duration,
      },
    };
  } catch (err) {
    // GAME-AUDIO-R001.1 — Missing asset: log and continue
    console.warn(`[Audio] Failed to decode audio file ${path}: ${err}`);
    return { ok: false, error: `Failed to decode ${path}: ${err}` };
  }
}

/**
 * Get a decoded audio buffer from the pool by name.
 * @param name — buffer identifier
 * @returns the AudioBuffer or undefined if not found
 */
export function getBuffer(name: string): AudioBuffer | undefined {
  return bufferPool.get(name);
}

/**
 * Get all buffer entries.
 */
export function getBufferPool(): AudioBufferEntry[] {
  const entries: AudioBufferEntry[] = [];
  for (const [name, buffer] of bufferPool) {
    entries.push({ name, buffer, duration: buffer.duration });
  }
  return entries;
}

/**
 * Check whether the buffer pool contains a given name.
 */
export function hasBuffer(name: string): boolean {
  return bufferPool.has(name);
}

/**
 * Get the Web Audio context.
 */
export function getAudioContext(): AudioContext | null {
  return audioContext;
}

/**
 * Get the master gain node.
 */
export function getMasterGain(): GainNode | null {
  return masterGain;
}

/**
 * Get the current audio configuration.
 */
export function getConfig(): AudioConfig {
  return { ...config };
}
