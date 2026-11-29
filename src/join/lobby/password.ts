// <GAME-JOIN-LOBBY-R008>-R008

import { getLobby } from './create.js';

/** In-memory password store for lobbies. */
const lobbyPasswords: Map<string, string> = new Map();

/**
 * Set a password for a lobby.
 * @param lobbyId - The lobby to protect.
 * @param password - The password to set.
 */
export function setLobbyPassword(lobbyId: string, password: string): void {
  lobbyPasswords.set(lobbyId, password);
  const lobby = getLobby(lobbyId);
  if (lobby) {
    lobby.passwordRequired = true;
    lobby.updatedAt = Date.now();
  }
}

/**
 * Verify a password against a lobby's stored password.
 * @param lobbyId - The lobby to check.
 * @param password - The password to verify.
 * @returns true if the password is correct.
 */
export function verifyLobbyPassword(lobbyId: string, password: string): boolean {
  const stored = lobbyPasswords.get(lobbyId);
  return stored === password;
}

/**
 * Remove a password from a lobby.
 * @param lobbyId - The lobby to unprotect.
 */
export function removeLobbyPassword(lobbyId: string): void {
  lobbyPasswords.delete(lobbyId);
  const lobby = getLobby(lobbyId);
  if (lobby) {
    lobby.passwordRequired = false;
    lobby.updatedAt = Date.now();
  }
}
