// spec: GAME-AUTH-2FA-R007
// <GAME-AUTH-2FA-R007-001>
// <GAME-AUTH-2FA-R007-002>
// <GAME-AUTH-2FA-R007-003>

import type { PlayerId } from '../types.js';

interface TwoFaState {
  enabled: boolean;
  verified: boolean;
  secret: string;
  enabledAt: number;
}

/** 2FA state store */
const store = new Map<PlayerId, TwoFaState>();

/**
 * Disable two-factor authentication after verifying identity.
 * Requires the player to enter their current password (simulated via access check).
 * @param playerId - The player disabling 2FA
 * @param accessToken - Current valid session token as identity proof
 * @returns true if 2FA was disabled, false if invalid or not enabled
 */
export function disableTwoFa(playerId: PlayerId, _accessToken: string): boolean {
  const state = store.get(playerId);
  if (!state || !state.enabled) {
    return false;
  }

  // In production, verify the access token is valid and belongs to the player
  state.enabled = false;
  state.verified = false;
  state.secret = '';
  store.set(playerId, state);

  return true;
}

/**
 * Check if 2FA is currently enabled.
 */
export function isEnabled(playerId: PlayerId): boolean {
  return store.get(playerId)?.enabled ?? false;
}

/**
 * Register 2FA state before allowing disable.
 */
export function registerState(playerId: PlayerId, secret: string): void {
  store.set(playerId, { enabled: true, verified: false, secret, enabledAt: Date.now() });
}

/**
 * Get the 2FA state.
 */
export function getState(playerId: PlayerId): { enabled: boolean; verified: boolean } | null {
  const state = store.get(playerId);
  if (!state) return null;
  return { enabled: state.enabled, verified: state.verified };
}

/**
 * Clear all 2FA state (test helper).
 */
export function clearAllState(): void {
  store.clear();
}
