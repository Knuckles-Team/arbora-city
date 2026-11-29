// <GAME-JOIN-LOBBY-R010>-R010

import type { LobbyState } from '../../types/join.js';
import { LobbyState as LobbyStateEnum } from '../../types/join.js';
import { getLobby } from './create.js';
import { lobbies } from './create.js';

/**
 * Destroy a lobby and kick all players.
 * @param lobbyId - The lobby to destroy.
 * @returns true if the lobby was found and destroyed.
 */
export function destroyLobby(lobbyId: string): boolean {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return false;
  }

  // Mark all players as kicked (in production, notify each player)
  lobby.currentPlayers = 0;
  lobby.state = LobbyStateEnum.Closed;
  lobby.updatedAt = Date.now();

  // Remove from the store
  lobbies.delete(lobbyId);
  return true;
}
