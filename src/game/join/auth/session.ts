// <GAME-JOIN-AUTH-R004>-R004

import type { JoinCredentials } from '../../types/join.js';

/** In-memory active session store. */
const sessions: Map<string, { playerId: string; expires: number; token: string }> =
  new Map();

const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes default

/**
 * Rotate a player's token (e.g., after suspicious activity).
 * Invalidates the old session and generates a new one.
 * @param playerId - The player whose token to rotate.
 * @returns The new credentials.
 */
export function rotateToken(playerId: string): JoinCredentials {
  const oldSession = sessions.get(playerId);
  if (oldSession) {
    sessions.delete(playerId);
  }

  const newToken = generateToken();
  sessions.set(playerId, {
    playerId,
    expires: Date.now() + SESSION_TTL_MS,
    token: newToken,
  });

  return { playerId, playerName: '', token: newToken };
}

/**
 * Refresh a player's session, extending the expiration.
 * @param playerId - The player whose session to refresh.
 * @returns true if the session was refreshed.
 */
export function refreshSession(playerId: string): boolean {
  const session = sessions.get(playerId);
  if (!session) {
    return false;
  }

  session.expires = Date.now() + SESSION_TTL_MS;
  return true;
}

/**
 * Get the current session for a player.
 * @param playerId - The player ID.
 * @returns The session or undefined.
 */
export function getSession(playerId: string): { playerId: string; expires: number; token: string } | undefined {
  const session = sessions.get(playerId);
  if (session && session.expires < Date.now()) {
    sessions.delete(playerId);
    return undefined;
  }
  if (session) {
    return { playerId: session.playerId, expires: session.expires, token: session.token };
  }
  return undefined;
}

/**
 * Check if a token is valid for the given player.
 * @param playerId - The player ID.
 * @param token - The token to check.
 * @returns true if valid.
 */
export function validateToken(playerId: string, token: string): boolean {
  const session = sessions.get(playerId);
  if (!session || session.expires < Date.now()) {
    return false;
  }
  return session.token === token;
}

/** Generate a random session token. */
function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 48; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
