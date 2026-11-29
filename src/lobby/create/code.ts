// <GAME-LOBBY-CREATE-R005>-R005

import { getLobby, lobbies } from './create.js';

/** Available characters for lobby code generation. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generate a unique lobby join code.
 * @param lobbyId - The lobby to generate a code for (replaces existing code).
 * @returns The newly generated code.
 */
export function generateLobbyCode(lobbyId: string): string | undefined {
  const lobby = getLobby(lobbyId);
  if (!lobby) return undefined;

  const newCode = generateCode();
  lobby.code = newCode;
  lobby.link = `game://join/${lobbyId}?code=${newCode}`;
  lobby.updatedAt = Date.now();
  return newCode;
}

/**
 * Generate a random 6-character alphanumeric code.
 * @returns The code string.
 */
function generateCode(): string {
  let attempts = 0;
  while (attempts < 100) {
    const code = Array.from({ length: 6 }, () =>
      CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length)),
    ).join('');
    // Check uniqueness against existing codes
    if (!codeExists(code)) {
      return code;
    }
    attempts += 1;
  }
  return `CODE-${Date.now().toString(36)}`;
}

/**
 * Check if a code already exists in any lobby.
 * @param code - The code to check.
 * @returns true if the code exists.
 */
function codeExists(code: string): boolean {
  return [...lobbies.values()].some((l) => l.code === code);
}
