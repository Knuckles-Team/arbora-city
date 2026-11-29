// GAME-AUDIO-PAUSE-R001 — Pause all audio output

import { getAudioContext } from '../init.js';

/**
 * Pause all audio output.
 * Suspends the audio context, stopping all sound.
 * @returns success or error
 */
export function pauseAllAudio(): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    // No audio engine yet: nothing is playing, so record the pause and resume it on init.
    pauseState.paused = true;
    return { ok: true };
  }

  if (ctx.state === 'suspended') {
    // Already paused
    return { ok: true };
  }

  ctx.suspend().then(() => {
    pauseState.paused = true;
  }).catch((err) => {
    console.warn(`[Audio] Failed to pause audio: ${err}`);
    pauseState.paused = false;
  });

  return { ok: true };
}

/**
 * Check if all audio is paused.
 * @returns true if audio is paused
 */
export function isAllPaused(): boolean {
  return pauseState.paused;
}

/**
 * Pause a specific gain node.
 * Disconnects the node temporarily.
 * @param gainNode — the gain node to pause
 * @returns success or error
 */
export function pauseNode(gainNode: GainNode): { ok: true } | { ok: false; error: string } {
  if (!gainNode) {
    return { ok: false, error: 'Invalid gain node' };
  }

  try {
    gainNode.disconnect();
    pausedNodes.set(gainNode, { previousConnections: [] });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: `Failed to pause node: ${err}` };
  }
}

/** Pause state singleton. */
export const pauseState = {
  paused: false,
};

/** Track paused nodes for resumption. */
const pausedNodes = new Map<GainNode, { previousConnections: AudioNode[] }>();
