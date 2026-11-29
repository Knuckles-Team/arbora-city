// GAME-AUDIO-SPATIALIZE-R002 — Distance-based attenuation

import { getAudioContext } from '../init.js';
import { type AudioPosition } from '../types.js';

/**
 * Calculate distance between two 3D positions.
 * @param a — first position
 * @param b — second position
 * @returns distance in world units
 */
function distanceBetween(a: AudioPosition, b: AudioPosition): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** Default attenuation parameters. */
const DEFAULT_ATTENUATION = {
  referenceDistance: 1.0,
  maxDistance: 100.0,
  rolloffFactor: 1.0,
};

/**
 * Calculate attenuation gain based on distance using inverse model.
 * The volume decreases as distance increases, clamped between 0 and 1.
 * @param sourcePosition — position of the audio source
 * @param listenerPosition — position of the listener
 * @param params — optional attenuation parameters
 * @returns gain value (0.0 to 1.0)
 */
export function calculateDistanceAttenuation(
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
  params?: Partial<typeof DEFAULT_ATTENUATION>,
): number {
  const p = { ...DEFAULT_ATTENUATION, ...params };
  const dist = distanceBetween(sourcePosition, listenerPosition);

  if (dist <= p.referenceDistance) {
    return 1.0;
  }

  if (dist >= p.maxDistance) {
    return 0.0;
  }

  // Inverse distance attenuation
  const normalizedDist = (dist - p.referenceDistance) / (p.maxDistance - p.referenceDistance);
  const gain = 1.0 - normalizedDist * p.rolloffFactor;
  return Math.max(0, Math.min(1, gain));
}

/**
 * Apply distance attenuation to a gain node.
 * Updates the gain value of the provided node based on source/listener positions.
 * @param gainNode — the gain node to update
 * @param sourcePosition — position of the audio source
 * @param listenerPosition — position of the listener
 * @returns success or error
 */
export function applyDistanceAttenuation(
  gainNode: GainNode,
  sourcePosition: AudioPosition,
  listenerPosition: AudioPosition,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const gain = calculateDistanceAttenuation(sourcePosition, listenerPosition);
  gainNode.gain.value = gain;

  return { ok: true };
}
