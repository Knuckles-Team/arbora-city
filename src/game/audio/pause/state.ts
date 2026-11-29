// GAME-AUDIO-PAUSE-R003 — Track the audio pause state

import { pauseState } from './pause.js';

/**
 * Get the current audio pause state.
 * @returns the pause state boolean
 */
export function getPauseState(): boolean {
  return pauseState.paused;
}

/**
 * Set the audio pause state manually.
 * @param paused — whether audio is paused
 */
export function setPauseState(paused: boolean): void {
  pauseState.paused = paused;
}

/**
 * Toggle the audio pause state.
 * @returns the new pause state
 */
export function togglePauseState(): boolean {
  pauseState.paused = !pauseState.paused;
  return pauseState.paused;
}

/**
 * Check if a specific node has been paused.
 * @param node — the node to check
 * @returns true if the node is paused
 */
export function isNodePaused(node: AudioNode): boolean {
  return pausedNodes.has(node);
}

/** Mark a node as paused.
 * @param node — the node to mark
 */
export function markNodePaused(node: AudioNode): void {
  pausedNodes.set(node, true);
}

/** Mark a node as unpaused (resumed).
 * @param node — the node to mark
 */
export function markNodeUnpaused(node: AudioNode): void {
  pausedNodes.delete(node);
}

/** Track paused nodes for state management. */
const pausedNodes = new Map<AudioNode, boolean>();
