// GAME-AUDIO-ECHO-R002 — Echo delay time configuration

import { getAudioContext } from '../init.js';

/**
 * Set the delay time for an echo effect.
 * Creates a DelayNode configured with the specified delay.
 * @param delayMs — delay time in milliseconds
 * @returns the configured DelayNode or error
 */
export function createDelay(delayMs: number): { ok: true; node: DelayNode } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  if (delayMs < 0) {
    return { ok: false, error: 'Delay must be non-negative' };
  }

  const delayNode = ctx.createDelay(5.0); // Max 5 seconds
  delayNode.delayTime.value = delayMs / 1000;

  return { ok: true, node: delayNode };
}

/**
 * Update the delay time of an existing DelayNode.
 * @param node — the delay node to update
 * @param delayMs — new delay time in milliseconds
 */
export function setDelayTime(node: DelayNode, delayMs: number): void {
  if (delayMs < 0) return;
  node.delayTime.value = delayMs / 1000;
}

/**
 * Get the current delay time from a DelayNode.
 * @param node — the delay node
 * @returns delay time in milliseconds
 */
export function getDelayTime(node: DelayNode): number {
  return node.delayTime.value * 1000;
}
