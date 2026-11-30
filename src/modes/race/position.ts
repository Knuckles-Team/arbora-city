// GAME-MODES-RACE-R005 — Show the player's current race position

import { getLapCount as getLaps } from './lap.ts';

export interface RacePositionEntry {
  playerId: string;
  position: number;
  laps: number;
  currentLapTime: number;
  bestLap: number;
}

/**
 * Show race position.
 * GAME-MODES-RACE-R005
 */
export function getRacePositions(playerIds: string[]): RacePositionEntry[] {
  return playerIds
    .map(id => ({
      playerId: id,
      laps: getLaps(id),
      currentLapTime: 0,
      bestLap: 0,
    }))
    .sort((a, b) => {
      // Primary: laps completed (descending)
      if (b.laps !== a.laps) return b.laps - a.laps;
      // Secondary: best lap time (ascending)
      return a.bestLap - b.bestLap;
    })
    .map((entry, index) => ({ ...entry, position: index + 1 }));
}

/**
 * Get a specific player's position.
 */
export function getPlayerPosition(playerId: string, playerIds: string[]): number {
  const positions = getRacePositions(playerIds);
  const entry = positions.find(p => p.playerId === playerId);
  return entry?.position ?? -1;
}

/**
 * Get the current leader.
 */
export function getLeaderPosition(playerIds: string[]): RacePositionEntry | null {
  if (playerIds.length === 0) return null;
  return getRacePositions(playerIds)[0];
}

/**
 * Get a formatted position string.
 */
export function getPositionDisplay(playerId: string, playerIds: string[]): string {
  const pos = getPlayerPosition(playerId, playerIds);
  return pos > 0 ? `${pos}/${playerIds.length}` : '--/--';
}
