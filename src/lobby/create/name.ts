// <GAME-LOBBY-CREATE-R002>-R002

import { getLobby } from './create.js';

/**
 * Set the name for a lobby.
 * @param lobbyId - The lobby to rename.
 * @param name - The new name.
 * @returns The updated lobby or undefined.
 */
export function setLobbyName(lobbyId: string, name: string): import('../../types/join.js').Lobby | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return undefined;
  }
  lobby.name = name;
  lobby.updatedAt = Date.now();
  return lobby;
}
