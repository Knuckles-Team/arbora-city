// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2

import type { Lobby, LobbyCreateParams } from '../../types/join.js';
import { LobbyState as LobbyStateEnum } from '../../types/join.js';

/** In-memory lobby store. */
export const lobbies: Map<string, Lobby> = new Map();

let lobbyIdCounter = 0;

/**
 * Create a new lobby with the given parameters.
 * @param hostPlayerId - The player creating the lobby.
 * @param hostPlayerName - The host's display name.
 * @param params - Optional lobby configuration.
 * @returns The created lobby.
 */
export function createLobby(
  hostPlayerId: string,
  hostPlayerName: string,
  params: LobbyCreateParams = {},
): Lobby {
  lobbyIdCounter += 1;
  const lobbyId = `lobby-${lobbyIdCounter}`;

  const now = Date.now();

  const lobby: Lobby = {
    lobbyId,
    code: generateLobbyCode(),
    link: generateLobbyLink(lobbyId),
    name: params.name || `Lobby ${lobbyIdCounter}`,
    maxPlayers: params.maxPlayers || 32,
    currentPlayers: 1,
    gameMode: params.gameMode || 'free_for_all',
    passwordRequired: !!params.password,
    hostPlayerId,
    hostPlayerName,
    createdAt: now,
    updatedAt: now,
    state: LobbyStateEnum.Open,
    members: [
      { playerId: hostPlayerId, playerName: hostPlayerName, role: 'host', joinedAt: now },
    ],
  };

  lobbies.set(lobbyId, lobby);
  return lobby;
}

/**
 * Get a lobby by its ID.
 * @param lobbyId - The lobby identifier.
 * @returns The lobby or undefined.
 */
export function getLobby(lobbyId: string): Lobby | undefined {
  return lobbies.get(lobbyId);
}

/**
 * List all non-closed lobbies.
 * @returns Array of lobby objects.
 */
export function listLobbies(): Lobby[] {
  return Array.from(lobbies.values()).filter(
    (l) => l.state !== LobbyStateEnum.Closed,
  );
}

/**
 * Generate a unique 6-character alphanumeric lobby code.
 * @returns The generated code.
 */
function generateLobbyCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let attempts = 0;
  while (attempts < 100) {
    const code = Array.from({ length: 6 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length)),
    ).join('');
    if (![...lobbies.values()].some((l) => l.code === code)) {
      return code;
    }
    attempts += 1;
  }
  return `CODE-${Date.now().toString(36)}`;
}

/**
 * Generate a shareable lobby join link.
 * @param lobbyId - The lobby identifier.
 * @returns The lobby link string.
 */
function generateLobbyLink(lobbyId: string): string {
  const lobby = lobbies.get(lobbyId);
  if (!lobby) return '';
  return `game://join/${lobbyId}?code=${lobby.code}`;
}
