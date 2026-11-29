// <GAME-JOIN-AUTH-R001>-R001

import type { JoinCredentials, AuthResult } from '../../types/join.js';

/** In-memory credential store for MVP (replaced by DB in production). */
const knownPlayers: Map<string, JoinCredentials> = new Map();

/**
 * Validate that credentials are well-formed and non-empty.
 * @param credentials - The credentials to validate.
 * @returns true if the credentials pass format checks.
 */
export function validateCredentials(credentials: JoinCredentials): boolean {
  if (!credentials.playerId || credentials.playerId.length < 3) {
    return false;
  }
  if (!credentials.playerName || credentials.playerName.length < 1) {
    return false;
  }
  if (!credentials.token || credentials.token.length < 8) {
    return false;
  }
  return true;
}

/**
 * Authenticate a player by checking credentials against the known store.
 * @param credentials - The credentials to authenticate.
 * @returns The authentication result.
 */
export function authenticate(credentials: JoinCredentials): AuthResult {
  if (!validateCredentials(credentials)) {
    return { valid: false, error: 'Invalid credential format' };
  }

  const stored = knownPlayers.get(credentials.playerId);
  if (!stored) {
    return { valid: false, error: 'Player not found' };
  }

  if (stored.token !== credentials.token) {
    return { valid: false, error: 'Invalid token' };
  }

  return { valid: true, playerId: credentials.playerId };
}

/**
 * Register a player in the store (for testing / dev purposes).
 * @param credentials - The credentials to register.
 */
export function registerPlayer(credentials: JoinCredentials): void {
  knownPlayers.set(credentials.playerId, credentials);
}

/**
 * Remove a player from the store (logout).
 * @param playerId - The player ID to remove.
 */
export function unregisterPlayer(playerId: string): void {
  knownPlayers.delete(playerId);
}
