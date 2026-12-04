// spec: CITY-ONLINE-R004.2

import { getLobby } from './create.js';
import { transitionLobby } from './lifecycle.js';
import { lobbies } from './create.js';
import { deleteLobbyPassword } from './password-store.js';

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
  if (lobby.state === 'closed') {
    // A closed lobby cannot be destroyed again — the machine refuses the edge.
    return false;
  }

  // Mark all players as kicked (in production, notify each player)
  lobby.members = [];
  deleteLobbyPassword(lobbyId);
  lobby.currentPlayers = 0;
  lobby.state = transitionLobby(lobby.state, 'Close');
  lobby.updatedAt = Date.now();

  // Remove from the store
  lobbies.delete(lobbyId);
  return true;
}
