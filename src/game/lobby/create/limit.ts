// <GAME-LOBBY-CREATE-R003>-R003

import { getLobby } from './create.js';

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 64;

/**
 * Set the player limit for a lobby.
 * @param lobbyId - The lobby to update.
 * @param limit - The new player limit.
 * @returns The updated lobby or undefined.
 */
export function setPlayerLimit(lobbyId: string, limit: number): import('../../types/join.js').Lobby | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  if (limit < MIN_PLAYERS || limit > MAX_PLAYERS) {
    throw new RangeError(`Player limit must be between ${MIN_PLAYERS} and ${MAX_PLAYERS}`);
  }

  // Adjust current players if the new limit is lower
  lobby.maxPlayers = limit;
  lobby.currentPlayers = Math.min(lobby.currentPlayers, limit);
  lobby.updatedAt = Date.now();
  return lobby;
}

/**
 * Get the current player limit for a lobby.
 * @param lobbyId - The lobby identifier.
 * @returns The player limit or undefined.
 */
export function getPlayerLimit(lobbyId: string): number | undefined {
  const lobby = getLobby(lobbyId);
  return lobby ? lobby.maxPlayers : undefined;
}
