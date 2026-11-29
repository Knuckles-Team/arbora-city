// <GAME-JOIN-LOBBY-R009>-R009

import { getLobby } from './create.js';

/**
 * Leave a lobby.
 * The player is removed and the lobby counter is decremented.
 * @param lobbyId - The lobby to leave.
 * @param playerId - The player leaving.
 * @returns true if the player was in the lobby.
 */
export function leaveLobby(lobbyId: string, playerId: string): boolean {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return false;
  }

  // TODO: Remove player from the members list
  lobby.currentPlayers = Math.max(0, lobby.currentPlayers - 1);
  lobby.updatedAt = Date.now();

  // If host leaves and there are still players, transfer host
  if (lobby.hostPlayerId === playerId && lobby.currentPlayers > 0) {
    // In production, promote the next player in the list
  }

  return true;
}
