// spec: CITY-ONLINE-R004.2

import { LobbyState as LobbyStateEnum } from '../../types/join.js';
import { getLobby, lobbies } from './create.js';

/**
 * Leave a lobby.
 * The player is removed from the lobby members list. If the host leaves and
 * members remain, the earliest-joined member is promoted to host. If no
 * members remain, the lobby is destroyed.
 * @param lobbyId - The lobby to leave.
 * @param playerId - The player leaving.
 * @returns true if the player was in the lobby.
 */
export function leaveLobby(lobbyId: string, playerId: string): boolean {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return false;
  }

  const index = lobby.members.findIndex((member) => member.playerId === playerId);
  if (index === -1) {
    return false;
  }

  const [left] = lobby.members.splice(index, 1);
  const wasHost = left?.role === 'host' || lobby.hostPlayerId === playerId;

  if (lobby.members.length === 0) {
    // No members remain — destroy the lobby
    lobby.currentPlayers = 0;
    lobby.updatedAt = Date.now();
    lobby.state = LobbyStateEnum.Closed;
    lobbies.delete(lobbyId);
    return true;
  }

  if (wasHost) {
    // Promote the earliest-joined remaining member to host
    const next = lobby.members.reduce((best, member) =>
      member.joinedAt < best.joinedAt ? member : best,
    );
    next.role = 'host';
    lobby.hostPlayerId = next.playerId;
    lobby.hostPlayerName = next.playerName;
  }

  lobby.currentPlayers = lobby.members.length;
  lobby.updatedAt = Date.now();

  return true;
}
