// GAME-SETTINGS-AUDIO-R005 — Audio mute toggle

interface MuteState {
  muted: boolean;
  onChange: ((muted: boolean) => void) | null;
}

const state: MuteState = {
  muted: false,
  onChange: null,
};

/** Toggle audio mute. Returns the new muted state. */
export function toggleMute(force?: boolean): boolean {
  const next = force !== undefined ? force : !state.muted;
  state.muted = next;
  state.onChange?.(state.muted);
  return state.muted;
}

/** Set mute state directly. */
export function setMuted(muted: boolean): boolean {
  return toggleMute(muted);
}

/** Check if audio is currently muted. */
export function isMuted(): boolean {
  return state.muted;
}

/** Register a callback fired when mute changes. */
export function onMuteChange(callback: (muted: boolean) => void): void {
  state.onChange = callback;
}
