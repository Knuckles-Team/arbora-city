// GAME-AUDIO-ECHO-R004 — Echo feedback control

import { getAudioContext } from '../init.js';

/**
 * Create a feedback GainNode for an echo effect.
 * The feedback node feeds the delayed signal back into the delay input.
 * @param feedbackLevel — feedback amount (0.0 = no feedback, 1.0 = maximum)
 * @returns the feedback gain node or error
 */
export function createFeedback(
  feedbackLevel: number,
): { ok: true; node: GainNode } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const clamped = Math.max(0, Math.min(feedbackLevel, 1));
  const node = ctx.createGain();
  node.gain.value = clamped;

  return { ok: true, node };
}

/**
 * Set the feedback level of an existing GainNode.
 * @param node — the feedback gain node
 * @param level — feedback amount (0.0 to 1.0)
 */
export function setFeedbackLevel(node: GainNode, level: number): void {
  const clamped = Math.max(0, Math.min(level, 1));
  node.gain.value = clamped;
}

/**
 * Get the current feedback level.
 * @param node — the feedback gain node
 * @returns feedback level (0.0 to 1.0)
 */
export function getFeedbackLevel(node: GainNode): number {
  return node.gain.value;
}
