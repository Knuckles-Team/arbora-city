// spec: GAME-MCP-AUDIO
// MCP audio type definitions — audio state, volume, SFX, and spatial audio controls.

import type { JsonValue } from '../core/types.js';

/** Audio channel types */
export type AudioChannel = 'music' | 'sfx' | 'ambient' | 'voice' | 'environment';

/** Audio source with position for spatialization */
export interface AudioSource {
  id: string;
  channel: AudioChannel;
  volume: number;
  paused: boolean;
  position?: { x: number; y: number; z: number };
  loop: boolean;
  durationMs: number;
  playedMs: number;
}

/** Audio settings exposed via MCP */
export interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  voiceVolume: number;
  muted: boolean;
  spatialEnabled: boolean;
  reverbEnabled: boolean;
  occlusionEnabled: boolean;
}

/** Audio track definition */
export interface AudioTrack {
  id: string;
  name: string;
  channel: AudioChannel;
  durationMs: number;
  loop: boolean;
  volume: number;
}

/** Spatial audio transform */
export interface SpatialTransform {
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  orientation: { pitch: number; yaw: number; roll: number };
}

/** Audio state snapshot */
export interface AudioState {
  settings: AudioSettings;
  activeSources: AudioSource[];
  currentTrack?: AudioTrack;
  spatialTransform: SpatialTransform;
}

export type AudioHandler = (params: JsonValue) => Promise<JsonValue>;
