// GAME-AUDIO-PAUSE-R002 — Resume all paused audio

import { getAudioContext } from '../init.js';
import { pauseState } from './pause.js';

/**
 * Resume all paused audio.
 * Resumes the suspended audio context.
 * @returns success or error
 */
export function resumeAllAudio(): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    // No audio engine yet: nothing is suspended, so just clear the recorded pause.
    pauseState.paused = false;
    return { ok: true };
  }

  if (ctx.state === 'running') {
    // Already running
    return { ok: true };
  }

  ctx.resume().then(() => {
    pauseState.paused = false;
  }).catch((err) => {
    console.warn(`[Audio] Failed to resume audio: ${err}`);
    pauseState.paused = true;
  });

  return { ok: true };
}

/**
 * Resume a specific paused gain node.
 * @param gainNode — the gain node to resume
 * @param destination — the destination node to reconnect to
 * @returns success or error
 */
export function resumeNode(
  gainNode: GainNode,
  destination: AudioNode,
): { ok: true } | { ok: false; error: string } {
  if (!gainNode || !destination) {
    return { ok: false, error: 'Invalid arguments' };
  }

  try {
    gainNode.connect(destination);
    pausedNodes.delete(gainNode);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: `Failed to resume node: ${err}` };
  }
}

/** Track paused nodes for resumption. */
const pausedNodes = new Map<GainNode, { previousConnections: AudioNode[] }>();
