// GAME-GAMEMODE-SPECTATE-JOIN-R002 — Display spectator list

import { getSpectators, type SpectatorPlayer } from './join';

export interface SpectatorListItem {
  playerId: string;
  playerName: string;
  freeCamera: boolean;
  targetPlayerId?: string;
}

/**
 * Display spectator list.
 * GAME-GAMEMODE-SPECTATE-JOIN-R002
 */
export function getSpectatorList(): SpectatorListItem[] {
  return getSpectators().map(s => ({
    playerId: s.playerId,
    playerName: s.playerName,
    freeCamera: s.freeCamera,
    targetPlayerId: s.targetPlayerId,
  }));
}

/**
 * Get spectator count.
 */
export function getSpectatorCount(): number {
  return getSpectators().length;
}

/**
 * Get a specific spectator.
 */
export function getSpectator(playerId: string): SpectatorPlayer | undefined {
  return getSpectators().find(s => s.playerId === playerId);
}

/**
 * Check if a player is a spectator.
 */
export function isSpectator(playerId: string): boolean {
  return getSpectators().some(s => s.playerId === playerId);
}
