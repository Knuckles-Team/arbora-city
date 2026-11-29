// GAME-AUDIO-OCCLUSION-R002 — Apply occlusion attenuation (reduce volume through surfaces)

import { detectOcclusion, type OcclusionHit } from './detect.js';
import type { AudioPosition } from '../types.js';

/**
 * Apply occlusion-based attenuation to a gain node.
 * Reduces volume based on occlusion between source and listener.
 * @param gainNode — the gain node to attenuate
 * @param sourcePosition — position of the sound source
 * @param listenerPosition — position of the listener
 * @returns success or error
 */
export function applyAttenuation(
  gainNode: GainNode,
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): { ok: true } | { ok: false; error: string } {
  if (!gainNode || !sourcePosition || !listenerPosition) {
    return { ok: false, error: 'Invalid arguments' };
  }

  const hit = detectOcclusion(sourcePosition, listenerPosition);
  if (hit) {
    // Attenuate by occlusion value (1.0 = silence, 0.0 = full volume)
    const attenuation = 1.0 - hit.occlusion;
    gainNode.gain.value *= attenuation;
  }

  return { ok: true };
}

/**
 * Calculate occlusion-based attenuation value.
 * @param sourcePosition — position of the sound source
 * @param listenerPosition — position of the listener
 * @returns attenuation value (0-1)
 */
export function calculateAttenuation(
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): number {
  const hit = detectOcclusion(sourcePosition, listenerPosition);
  if (hit) {
    return 1.0 - hit.occlusion;
  }
  return 1.0;
}
