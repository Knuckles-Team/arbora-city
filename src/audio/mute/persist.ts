// GAME-AUDIO-MUTE-R002 — Persist mute state across sessions

const STORAGE_KEY = 'audio-mute-state';

/**
 * Persist the mute state to localStorage.
 * @param muted — current mute state
 */
export function persistMute(muted: boolean): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, muted ? 'true' : 'false');
    } catch {
      // localStorage may be unavailable (e.g., private browsing)
    }
  }
}

/**
 * Load the persisted mute state.
 * @returns the stored mute state, or undefined if not set
 */
export function loadPersistedMute(): boolean | undefined {
  if (typeof localStorage !== 'undefined') {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      if (value === 'true') return true;
      if (value === 'false') return false;
    } catch {
      // localStorage may be unavailable
    }
  }
  return undefined;
}

/**
 * Clear the persisted mute state.
 */
export function clearPersistedMute(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}
