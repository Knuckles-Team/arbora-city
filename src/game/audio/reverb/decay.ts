// GAME-AUDIO-REVERB-R003 — Adjust the reverb decay time

import { activeReverbs, type ReverbEffect } from './apply.js';

/**
 * Adjust the decay time for a reverb effect.
 * Updates the wet/dry mix based on decay changes.
 * @param sourceId — the source identifier
 * @param newDecay — the new decay time
 * @returns success or error
 */
export function adjustDecay(
  sourceId: string,
  newDecay: number,
): { ok: true } | { ok: false; error: string } {
  const effect = activeReverbs.get(sourceId);
  if (!effect) {
    return { ok: false, error: `No reverb effect found for source: ${sourceId}` };
  }

  // Adjust wet/gain based on decay time
  // Longer decay → more wet signal
  const wetAmount = Math.min(Math.max(newDecay / 5, 0), 1);
  effect.wetGain.gain.value = wetAmount;

  return { ok: true };
}
