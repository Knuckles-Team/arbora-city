// GAME-AUDIO-MIXING-R002 — Volume envelope over time

import { getAudioContext } from '../init.js';

/** A single point in a volume envelope (time, volume). */
export interface EnvelopePoint {
  time: number;      // seconds from envelope start
  volume: number;    // 0.0 to 1.0
}

/** An envelope definition: sequence of points with interpolation. */
export interface VolumeEnvelope {
  points: EnvelopePoint[];
  duration: number;  // total duration in seconds
}

/**
 * Create a volume envelope with a linear ramp.
 * @param startVolume — starting volume (0.0 to 1.0)
 * @param endVolume — ending volume (0.0 to 1.0)
 * @param duration — duration in seconds
 * @returns the envelope
 */
export function createLinearEnvelope(
  startVolume: number,
  endVolume: number,
  duration: number,
): VolumeEnvelope {
  return {
    points: [
      { time: 0, volume: startVolume },
      { time: duration, volume: endVolume },
    ],
    duration,
  };
}

/**
 * Create a fade-in envelope (0 → target volume).
 * @param targetVolume — target volume (0.0 to 1.0)
 * @param duration — fade-in duration in seconds
 * @returns the envelope
 */
export function createFadeIn(targetVolume: number, duration: number): VolumeEnvelope {
  return createLinearEnvelope(0, targetVolume, duration);
}

/**
 * Create a fade-out envelope (current → 0).
 * @param currentVolume — starting volume (0.0 to 1.0)
 * @param duration — fade-out duration in seconds
 * @returns the envelope
 */
export function createFadeOut(currentVolume: number, duration: number): VolumeEnvelope {
  return createLinearEnvelope(currentVolume, 0, duration);
}

/**
 * Evaluate an envelope at a given time offset.
 * Uses linear interpolation between consecutive points.
 * @param envelope — the envelope to evaluate
 * @param offset — time offset in seconds
 * @returns interpolated volume (0.0 to 1.0)
 */
export function evaluateEnvelope(
  envelope: VolumeEnvelope,
  offset: number,
): number {
  if (envelope.points.length === 0) return 0;
  if (envelope.points.length === 1) return envelope.points[0].volume;

  const clampedOffset = Math.max(0, Math.min(offset, envelope.duration));

  // Find the segment containing the offset
  let lower = envelope.points[0];
  let upper = envelope.points[envelope.points.length - 1];

  for (let i = 0; i < envelope.points.length - 1; i++) {
    if (envelope.points[i].time <= clampedOffset && clampedOffset <= envelope.points[i + 1].time) {
      lower = envelope.points[i];
      upper = envelope.points[i + 1];
      break;
    }
  }

  if (lower === upper) return lower.volume;

  const t = (clampedOffset - lower.time) / (upper.time - lower.time);
  return lower.volume + t * (upper.volume - lower.volume);
}

/**
 * Apply an envelope to a gain node over time using scheduling.
 * @param gainNode — the gain node to modulate
 * @param envelope — the volume envelope
 * @param startTime — when to start applying (AudioContext.currentTime offset)
 * @returns success or error
 */
export function applyEnvelopeToGain(
  gainNode: GainNode,
  envelope: VolumeEnvelope,
  startTime: number,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  // Set initial value
  const firstVolume = evaluateEnvelope(envelope, 0);
  gainNode.gain.setValueAtTime(firstVolume, ctx.currentTime + startTime);

  // Schedule each point
  for (let i = 1; i < envelope.points.length; i++) {
    const point = envelope.points[i];
    gainNode.gain.linearRampToValueAtTime(
      point.volume,
      ctx.currentTime + startTime + point.time,
    );
  }

  return { ok: true };
}
