// spec: CITY-ONLINE-R004.2

import { getLobby } from './create.js';
import { storeLobbyPassword, getLobbyPassword, deleteLobbyPassword } from './password-store.js';

/**
 * Set a password for a lobby.
 * @param lobbyId - The lobby to protect.
 * @param password - The password to set.
 */
export function setLobbyPassword(lobbyId: string, password: string): void {
  storeLobbyPassword(lobbyId, password);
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
  return getLobbyPassword(lobbyId) === password;
}

/**
 * Remove a password from a lobby.
 * @param lobbyId - The lobby to unprotect.
 */
export function removeLobbyPassword(lobbyId: string): void {
  deleteLobbyPassword(lobbyId);
  const lobby = getLobby(lobbyId);
  if (lobby) {
    lobby.passwordRequired = false;
    lobby.updatedAt = Date.now();
  }
}
