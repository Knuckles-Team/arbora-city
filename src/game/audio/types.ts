// GAME-AUDIO-R001 — Audio engine type definitions

/** Audio buffer stored in the decoded buffer pool. */
export interface AudioBufferEntry {
  name: string;
  buffer: AudioBuffer;
  duration: number;
}

/** Configuration for a single audio source. */
export interface AudioSourceConfig {
  name: string;
  path: string;
  volume?: number;
  loop?: boolean;
  type?: 'sfx' | 'ambient' | 'music' | 'engine' | 'voice';
}

/** Configuration loaded from the engine config. */
export interface AudioConfig {
  masterVolume: number;       // 0.0 to 1.0
  defaultAmbientVolume: number; // 0.0 to 1.0, default 0.5
  bufferPool: AudioSourceConfig[];
}

/** Default audio configuration values. */
export const DEFAULT_AUDIO_CONFIG: AudioConfig = {
  masterVolume: 1.0,
  defaultAmbientVolume: 0.5,
  bufferPool: [],
};

/** 3D position for audio sources. */
export interface AudioPosition {
  x: number;
  y: number;
  z: number;
}

/** Parameters for a playing audio node. */
export interface PlayParams {
  sourceNode: AudioBufferSourceNode;
  gainNode: GainNode;
  pannerNode?: PannerNode;
  loop?: boolean;
}

/** State for a vehicle engine sound. */
export interface EngineSoundState {
  playing: boolean;
  gainNode: GainNode;
  volume: number;
}

/** Mute state for the audio engine. */
export interface MuteState {
  muted: boolean;
  previousVolume: number;
}

/** Pause state for the audio engine. */
export interface PauseState {
  paused: boolean;
  pausedNodes: Map<AudioBufferSourceNode, { startOffset: number }>;
}

/** Result type for audio operations. */
export type AudioResult<T> = { ok: true; value: T } | { ok: false; error: string };
