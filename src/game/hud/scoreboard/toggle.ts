// Toggle scoreboard visibility
// GAME-HUD-SCOREBOARD-R001

import { type ScoreboardState, type PlayerStats } from '../types';

export interface ToggleOptions {
  visible: boolean;
}

/**
 * Show or hide the scoreboard.
 * The game shows or hides the scoreboard.
 */
export function toggleScoreboard(
  state: ScoreboardState,
  options: ToggleOptions,
): ScoreboardState {
  state.visible = options.visible;
  return state;
}

/**
 * Check if the scoreboard is visible.
 */
export function isScoreboardVisible(state: ScoreboardState): boolean {
  return state.visible;
}

/**
 * Create default scoreboard state.
 */
export function createScoreboardState(players: PlayerStats[]): ScoreboardState {
  return {
    visible: false,
    players: players,
    teams: [],
    sortBy: 'score',
    sortAscending: false,
  };
}
