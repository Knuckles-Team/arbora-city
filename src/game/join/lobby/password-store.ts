// spec: CITY-ONLINE-R004.2

/** In-memory password store for lobbies, kept in its own module so the lobby
 * create module can store a password without importing the password module
 * (which would create a cycle with the create module). */
const lobbyPasswords = new Map<string, string>();

/** Store a password for a lobby. */
export function storeLobbyPassword(lobbyId: string, password: string): void {
  lobbyPasswords.set(lobbyId, password);
}

/** Read the stored password for a lobby, if any. */
export function getLobbyPassword(lobbyId: string): string | undefined {
  return lobbyPasswords.get(lobbyId);
}

/** Remove the stored password for a lobby. */
export function deleteLobbyPassword(lobbyId: string): void {
  lobbyPasswords.delete(lobbyId);
}
