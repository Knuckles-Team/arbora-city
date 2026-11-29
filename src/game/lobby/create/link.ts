// <GAME-LOBBY-CREATE-R006>-R006

import { getLobby } from './create.js';

/** Base URL for lobby join links. */
const LOBBY_JOIN_PREFIX = 'game://join/';

/**
 * Generate a shareable lobby join link.
 * @param lobbyId - The lobby to generate a link for.
 * @returns The lobby join link or undefined.
 */
export function generateLobbyLink(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  return `${LOBBY_JOIN_PREFIX}${lobbyId}?code=${lobby.code}`;
}

/**
 * Update the link for a lobby (regenerate after code change).
 * @param lobbyId - The lobby to update.
 * @returns The new link or undefined.
 */
export function updateLobbyLink(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  lobby.link = `${LOBBY_JOIN_PREFIX}${lobbyId}?code=${lobby.code}`;
  lobby.updatedAt = Date.now();
  return lobby.link;
}
