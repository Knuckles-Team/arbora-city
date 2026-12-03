// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2

import type { Lobby, LobbyJoinResult } from '../../types/join.js';
import { LobbyState as LobbyStateEnum } from '../../types/join.js';
import { listLobbies } from './create.js';
import { verifyLobbyPassword } from './password.js';

// In-memory store mirror for code lookup

/**
 * Join a lobby by its alphanumeric code.
 * @param lobbyCode - The lobby join code.
 * @param playerId - The player attempting to join.
 * @param playerName - The player's display name.
 * @param password - Optional password for password-protected lobbies.
 * @returns The join result.
 */
export function joinByCode(
  lobbyCode: string,
  playerId: string,
  playerName: string,
  password?: string,
): LobbyJoinResult {
  // Find the lobby by code
  const lobby = findLobbyByCode(lobbyCode);
  if (!lobby) {
    return { success: false, error: 'Lobby not found' };
  }

  // Check lobby state
  if (lobby.state !== LobbyStateEnum.Open) {
    return { success: false, error: `Lobby is ${lobby.state}` };
  }

  // Check capacity
  if (lobby.members.length >= lobby.maxPlayers) {
    return { success: false, error: 'Lobby is full' };
  }

  // Check password
  if (lobby.passwordRequired) {
    if (!password) {
      return { success: false, error: 'Password required', requiredPassword: true };
    }
    if (!verifyLobbyPassword(lobby.lobbyId, password)) {
      return { success: false, error: 'Incorrect password' };
    }
  }

  // Refuse a player who is already in the lobby
  if (lobby.members.some((member) => member.playerId === playerId)) {
    return { success: false, error: 'Already in lobby' };
  }

  // Add the player to the lobby members list
  lobby.members.push({ playerId, playerName, role: 'member', joinedAt: Date.now() });
  lobby.currentPlayers = lobby.members.length;
  lobby.updatedAt = Date.now();

  return { success: true, lobby };
}

/**
 * Join a lobby by its link.
 * The link encodes both the lobby ID and the code.
 * @param link - The lobby join link (game://join/<id>?code=<code>).
 * @param playerId - The player attempting to join.
 * @param playerName - The player's display name.
 * @param password - Optional password for password-protected lobbies.
 * @returns The join result.
 */
export function joinByLink(
  link: string,
  playerId: string,
  playerName: string,
  password?: string,
): LobbyJoinResult {
  try {
    const parsed = parseLobbyLink(link);
    if (!parsed) {
      return { success: false, error: 'Invalid lobby link format' };
    }

    // The link encodes both the lobby id and the code; the code must resolve
    // to the lobby the link claims, so a tampered link cannot redirect a join.
    const lobby = findLobbyByCode(parsed.code);
    if (!lobby) {
      return { success: false, error: 'Lobby not found' };
    }
    if (lobby.lobbyId !== parsed.lobbyId) {
      return { success: false, error: 'Lobby link mismatch' };
    }

    return joinByCode(parsed.code, playerId, playerName, password);
  } catch {
    return { success: false, error: 'Failed to parse lobby link' };
  }
}

/**
 * Parse a lobby link into its components.
 * @param link - The lobby join link.
 * @returns The parsed lobby ID and code, or undefined.
 */
function parseLobbyLink(link: string): { lobbyId: string; code: string } | undefined {
  const prefix = 'game://join/';
  if (!link.startsWith(prefix)) {
    return undefined;
  }

  const afterPrefix = link.substring(prefix.length);
  const queryIndex = afterPrefix.indexOf('?code=');
  if (queryIndex === -1) {
    return undefined;
  }

  const lobbyId = afterPrefix.substring(0, queryIndex);
  const code = afterPrefix.substring(queryIndex + 6);
  if (!lobbyId || !code) {
    return undefined;
  }

  return { lobbyId, code };
}

/**
 * Find a lobby by its alphanumeric code by searching all lobbies.
 * @param code - The lobby code.
 * @returns The matching lobby or undefined.
 */
function findLobbyByCode(code: string): Lobby | undefined {
  for (const lobby of listLobbies()) {
    if (lobby.code === code) {
      return lobby;
    }
  }
  return undefined;
}
