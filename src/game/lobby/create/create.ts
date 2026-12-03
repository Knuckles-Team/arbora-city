// spec: CITY-ONLINE-R004.2

import type { Lobby, LobbyCreateParams } from '../../types/join.js';
import { LobbyState as LobbyStateEnum } from '../../types/join.js';
import { storeLobbyPassword } from '../../join/lobby/password-store.js';

/** In-memory lobby store for the lobby-create module. */
export const lobbies: Map<string, Lobby> = new Map();
let idCounter = 0;

/**
 * Create a new lobby.
 * @param hostPlayerId - The player creating the lobby.
 * @param hostPlayerName - The host's display name.
 * @param params - Optional lobby configuration parameters.
 * @returns The created lobby.
 */
export function createLobby(
  hostPlayerId: string,
  hostPlayerName: string,
  params: LobbyCreateParams = {},
): Lobby {
  idCounter += 1;
  const lobbyId = `lobby-${idCounter}`;

  const now = Date.now();
  const code = generateLobbyCode();
  const link = `game://join/${lobbyId}?code=${code}`;

  const lobby: Lobby = {
    lobbyId,
    code,
    link,
    name: params.name || `Lobby ${idCounter}`,
    maxPlayers: params.maxPlayers || 32,
    currentPlayers: 1, // Host counts as one player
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

  if (params.password) {
    storeLobbyPassword(lobbyId, params.password);
  }

  lobbies.set(lobbyId, lobby);
  return lobby;
}

/**
 * Get a lobby by ID.
 * @param lobbyId - The lobby identifier.
 * @returns The lobby or undefined.
 */
export function getLobby(lobbyId: string): Lobby | undefined {
  return lobbies.get(lobbyId);
}

/**
 * Get all lobbies.
 * @returns Array of all lobbies.
 */
export function getAllLobbies(): Lobby[] {
  return Array.from(lobbies.values());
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
