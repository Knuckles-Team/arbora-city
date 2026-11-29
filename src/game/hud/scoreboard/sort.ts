// Sort the scoreboard by a selected column
// GAME-HUD-SCOREBOARD-R003

import { type ScoreboardState, type PlayerStats } from '../types';

export interface SortOptions {
  sortBy: keyof PlayerStats;
  ascending?: boolean;
}

/**
 * Sort the scoreboard by a selected column.
 * The game sorts the scoreboard by a selected column.
 */
export function sortScoreboard(
  state: ScoreboardState,
  options: SortOptions,
): ScoreboardState {
  const { sortBy, ascending = true } = options;

  state.players.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return ascending ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }

    return ascending
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  state.sortBy = sortBy;
  state.sortAscending = ascending;

  return state;
}

/**
 * Get available sort columns.
 */
export function getSortColumns(): (keyof PlayerStats)[] {
  return ['name', 'score', 'kills', 'deaths', 'assists', 'ping', 'team'];
}
