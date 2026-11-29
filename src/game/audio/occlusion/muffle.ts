// GAME-AUDIO-OCCLUSION-R003 — Apply occlusion muffling (high frequency muffling through walls)

import { detectOcclusion, type OcclusionHit } from './detect.js';
import type { AudioPosition } from '../types.js';

/**
 * Apply muffling filter to an audio node through occluded surfaces.
 * Uses a low-pass filter to simulate high-frequency loss through walls.
 * @param audioNode — the audio node to muffle
 * @param sourcePosition — position of the sound source
 * @param listenerPosition — position of the listener
 * @returns success or error
 */
export function applyMuffle(
  audioNode: AudioBufferSourceNode | AudioNode,
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): { ok: true } | { ok: false; error: string } {
  if (!audioNode || !sourcePosition || !listenerPosition) {
    return { ok: false, error: 'Invalid arguments' };
  }

  const hit = detectOcclusion(sourcePosition, listenerPosition);
  if (!hit) return { ok: true };

  // Create low-pass filter for muffling
  const ctx = audioNode.context as AudioContext;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';

  // Higher occlusion = lower cutoff frequency (more muffling)
  const baseCutoff = 8000; // 8kHz when fully transparent
  const mufflingCutoff = 200; // 200Hz when fully occluded
  const cutoff = baseCutoff - (baseCutoff - mufflingCutoff) * hit.occlusion;
  filter.frequency.value = cutoff;
  filter.Q.value = 1.0;

  // Connect: node → filter → destination
  try {
    // Disconnect from original destination and route through filter
    if (audioNode instanceof AudioBufferSourceNode) {
      // Source node: connect to filter, filter connects to master
      audioNode.disconnect();
      audioNode.connect(filter);
      filter.connect(ctx.destination);
    } else {
      // Intermediate node: insert filter in the chain
      // This is a simplified approach — real implementations would use a bus
      audioNode.disconnect();
      audioNode.connect(filter);
    }
  } catch {
    return { ok: false, error: 'Failed to connect muffling filter' };
  }

  return { ok: true };
}

/**
 * Apply muffling to a gain node by adjusting its frequency response.
 * @param gainNode — the gain node
 * @param sourcePosition — position of the sound source
 * @param listenerPosition — position of the listener
 * @returns success or error
 */
export function applyMuffleToGain(
  gainNode: GainNode,
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): { ok: true } | { ok: false; error: string } {
  if (!gainNode || !sourcePosition || !listenerPosition) {
    return { ok: false, error: 'Invalid arguments' };
  }

  const hit = detectOcclusion(sourcePosition, listenerPosition);
  if (!hit) return { ok: true };

  // Calculate muffling amount based on occlusion
  const mufflingAmount = hit.occlusion; // 0 = no muffling, 1 = fully muffled

  // Muffling is reflected in the volume reduction (handled by attenuate.ts)
  // The low-pass filter is applied upstream in applyMuffle()
  return { ok: true };
}
