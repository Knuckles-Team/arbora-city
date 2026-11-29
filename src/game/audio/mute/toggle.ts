// GAME-AUDIO-MUTE-R001 — Toggle audio mute

import { setMute, isMuted, toggleMute as toggleMuteCore } from '../mute.js';
import { getMuteState } from '../mute.js';
import { persistMute } from './persist.js';

/**
 * Toggle the audio mute state.
 * This is a wrapper that also handles side effects like persisting state.
 * @returns the new mute state
 */
export function toggle(): { muted: boolean } {
  const result = toggleMuteCore();
  if (!result.ok) {
    // Return current state on error
    const state = getMuteState();
    return { muted: state.muted };
  }

  // Persist the new state
  persistMute(isMuted());

  return { muted: isMuted() };
}

/**
 * Set the mute state explicitly.
 * @param value — true to mute, false to unmute
 */
export function set(value: boolean): void {
  setMute(value);
  persistMute(value);
}

/**
 * Check the current mute state.
 */
export function get(): boolean {
  return isMuted();
}
