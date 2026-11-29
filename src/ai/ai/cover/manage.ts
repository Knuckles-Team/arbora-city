// GAME-AI-COVER-R003
// Cover management: Track active cover and update status

import type { CoverPoint, CoverStatus } from './cover.js';

export interface ActiveCoverState {
  currentCover: CoverPoint | null;
  previousCover: CoverPoint | null;
  status: CoverStatus;
  lastUpdated: number;
  exposureTime: number;
}

export function initCoverState(): ActiveCoverState {
  return {
    currentCover: null,
    previousCover: null,
    status: 'exposed',
    lastUpdated: Date.now(),
    exposureTime: 0,
  };
}

export function updateCoverState(state: ActiveCoverState, newCover: CoverPoint | null, now: number): void {
  if (newCover === null) {
    if (state.status !== 'exposed') {
      state.previousCover = state.currentCover;
      state.status = 'exposed';
    }
    state.exposureTime += now - state.lastUpdated;
  } else {
    if (state.currentCover?.id !== newCover.id) {
      state.previousCover = state.currentCover;
      state.currentCover = newCover;
      state.status = newCover.lineOfSightBlocked ? 'inCover' : 'movingToCover';
      state.exposureTime = 0;
    }
  }
  state.lastUpdated = now;
}

export function getCoverQuality(state: ActiveCoverState): number {
  if (state.currentCover) {
    return state.currentCover.protection;
  }
  return 0;
}

export function shouldAbandonCover(state: ActiveCoverState, timeSinceLastUpdate: number): boolean {
  if (state.status !== 'inCover') return false;
  // Abandon cover after 30 seconds of no new action
  return timeSinceLastUpdate > 30000;
}
