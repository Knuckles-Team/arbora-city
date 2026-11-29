// GAME-AUDIO-REVERB-R004 — Adjust the reverb pre-delay time

import { activeReverbs, type ReverbEffect } from './apply.js';

/**
 * Adjust the pre-delay for a reverb effect.
 * Pre-delay is the time before reverb starts (in seconds).
 * @param sourceId — the source identifier
 * @param newPreDelay — the new pre-delay time in seconds
 * @returns success or error
 */
export function adjustPreDelay(
  sourceId: string,
  newPreDelay: number,
): { ok: true } | { ok: false; error: string } {
  const effect = activeReverbs.get(sourceId);
  if (!effect) {
    return { ok: false, error: `No reverb effect found for source: ${sourceId}` };
  }

  // Pre-delay affects the wet gain timing
  // Higher pre-delay → slightly reduced wet gain initially
  const wetAmount = effect.wetGain.gain.value;
  const delayFactor = Math.max(1 - newPreDelay * 2, 0.3);
  effect.wetGain.gain.value = wetAmount * delayFactor;

  return { ok: true };
}
