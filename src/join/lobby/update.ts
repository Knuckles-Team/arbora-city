// <GAME-JOIN-LOBBY-R007>-R007

import type { Lobby, LobbyUpdatePatch } from '../../types/join.js';
import { getLobby } from './create.js';

/**
 * Update a lobby's settings.
 * Only the host or admin can update a lobby.
 * @param lobbyId - The lobby to update.
 * @param patch - The patch containing updated values.
 * @returns The updated lobby or undefined.
 */
export function updateLobby(lobbyId: string, patch: LobbyUpdatePatch): Lobby | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return undefined;
  }

  if (patch.name !== undefined) lobby.name = patch.name;
  if (patch.maxPlayers !== undefined) lobby.maxPlayers = patch.maxPlayers;
  if (patch.gameMode !== undefined) lobby.gameMode = patch.gameMode;

  lobby.updatedAt = Date.now();
  return lobby;
}

/**
 * Patch a lobby with specific changes.
 * @param lobbyId - The lobby identifier.
 * @param updates - Fields to update.
 * @returns The patched lobby or undefined.
 */
export function patchLobby(lobbyId: string, updates: Record<string, unknown>): Lobby | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  for (const [key, value] of Object.entries(updates)) {
    (lobby as unknown as Record<string, unknown>)[key] = value;
  }

  lobby.updatedAt = Date.now();
  return lobby;
}
