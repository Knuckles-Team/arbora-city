// spec: GAME-JOIN-QUICKPLAY-R001
// spec: GAME-JOIN-QUICKPLAY-R006

import type { QuickPlayState } from '../../types/join.js';

/** Current quick play state. */
export const quickPlayState: QuickPlayState = {
  searching: false,
  cancelled: false,
};

/** Callback for search completion. */
export let searchCallback: ((serverId: string) => void) | null = null;

/** Internal search timer. */
export let searchTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Set the search timer (for cancellation by other modules).
 * @param timer - The timer or null.
 */
export function setSearchTimer(timer: ReturnType<typeof setTimeout> | null): void {
  searchTimer = timer;
}

/**
 * Start a quick play search for an available server.
 * @param onServerReady - Callback invoked when a server is found.
 * @returns true if a search was started.
 */
export function startQuickPlay(onServerReady: (serverId: string) => void): boolean {
  if (quickPlayState.searching) {
    return false; // Already searching
  }

  quickPlayState.searching = true;
  quickPlayState.cancelled = false;
  quickPlayState.startTime = Date.now();
  searchCallback = onServerReady;

  // Simulate search with a timeout (in production, this polls the server list)
  searchTimer = setTimeout(() => {
    if (quickPlayState.cancelled) return;
    // Trigger ready with a simulated server ID
    if (searchCallback) {
      searchCallback('server-quickplay-001');
    }
    quickPlayState.searching = false;
    quickPlayState.cancelled = false;
    searchTimer = null;
  }, 2000);

  return true;
}

/**
 * Check if quick play is currently searching.
 * @returns true if searching.
 */
export function isSearching(): boolean {
  return quickPlayState.searching;
}

/**
 * Get the current quick play state.
 * @returns The quick play state.
 */
export function getState(): QuickPlayState {
  return { ...quickPlayState };
}
