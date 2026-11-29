// <GAME-LOBBY-CREATE-R004>-R004

import { getLobby } from './create.js';

/** Default game mode for new lobbies. */
const DEFAULT_GAME_MODE = 'free_for_all';

/**
 * Set the game mode for a lobby.
 * @param lobbyId - The lobby to update.
 * @param gameMode - The game mode to set.
 * @returns The updated lobby or undefined.
 */
export function setGameMode(lobbyId: string, gameMode: string): import('../../types/join.js').Lobby | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  lobby.gameMode = gameMode;
  lobby.updatedAt = Date.now();
  return lobby;
}

/**
 * Get the game mode for a lobby.
 * @param lobbyId - The lobby identifier.
 * @returns The game mode or undefined.
 */
export function getGameMode(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  return lobby ? lobby.gameMode : undefined;
}
