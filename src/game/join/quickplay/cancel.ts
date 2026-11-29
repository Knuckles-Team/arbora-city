// <GAME-JOIN-QUICKPLAY-R006>-R006

import { quickPlayState, setSearchTimer } from './start.js';

/**
 * Cancel an in-progress quick play search.
 * @returns true if a search was cancelled.
 */
export function cancelQuickPlay(): boolean {
  if (!quickPlayState.searching) {
    return false;
  }

  quickPlayState.cancelled = true;
  quickPlayState.searching = false;

  setSearchTimer(null);

  return true;
}
