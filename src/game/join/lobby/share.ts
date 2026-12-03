// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2

import { getLobby } from './create.js';

/**
 * Share a lobby code with other players.
 * The lobby code is a short alphanumeric string used to join a lobby.
 * @param lobbyId - The lobby identifier.
 * @returns The lobby code or undefined if lobby not found.
 */
export function shareLobbyCode(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return undefined;
  }
  return lobby.code;
}

/**
 * Generate a shareable lobby join link for a lobby.
 * @param lobbyId - The lobby identifier.
 * @returns The lobby join link or undefined.
 */
export function generateLobbyLink(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) {
    return undefined;
  }
  return lobby.link;
}

/**
 * Validate that a lobby code is in the expected format.
 * @param code - The code to validate.
 * @returns true if the format is valid.
 */
export function validateLobbyCode(code: string): boolean {
  // 6 uppercase characters from the lobby alphabet (excluding ambiguous chars)
  return /^[A-HJ-NP-Z2-9]{6}$/.test(code);
}
