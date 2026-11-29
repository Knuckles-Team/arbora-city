// spec: GAME-AUTH-2FA-R002
// <GAME-AUTH-2FA-R002-001>
// <GAME-AUTH-2FA-R002-002>
// <GAME-AUTH-2FA-R002-003>

import type { PlayerId, TwoFaVerifyResult } from '../types.js';

interface TwoFaState {
  enabled: boolean;
  secret: string;
  verified: boolean;
  enabledAt: number;
}

/** 2FA state store */
const store = new Map<PlayerId, TwoFaState>();

/**
 * Verify a time-based two-factor code during login.
 * Implements a simplified TOTP: codes valid for a 30-second window.
 * @param playerId - Player attempting verification
 * @param code - The 6-digit code entered by the player
 * @returns Verification result
 */
export async function verifyTwoFaCode(playerId: PlayerId, code: string): Promise<TwoFaVerifyResult> {
  const state = store.get(playerId);
  if (!state) {
    return { success: false, valid: false, reason: 'Two-factor is not enabled' };
  }

  if (!state.enabled) {
    return { success: false, valid: false, reason: 'Two-factor is disabled' };
  }

  // Validate code format (6 digits)
  if (!/^\d{6}$/.test(code)) {
    return { success: false, valid: false, reason: 'Code must be 6 digits' };
  }

  // TOTP verification: check current and adjacent time steps
  const timeStep = getCurrentTimeStep();
  for (let offset = -1; offset <= 1; offset++) {
    if (await verifyCode(state.secret, code, timeStep + offset)) {
      state.verified = true;
      store.set(playerId, state);
      return { success: true, valid: true };
    }
  }

  return { success: false, valid: false, reason: 'Invalid verification code' };
}

/**
 * Check if 2FA is enabled for a player.
 */
export function isEnabled(playerId: PlayerId): boolean {
  return store.get(playerId)?.enabled ?? false;
}

/**
 * Register a player's 2FA state for verification.
 */
export function registerState(playerId: PlayerId, secret: string): void {
  store.set(playerId, { enabled: true, secret, verified: false, enabledAt: Date.now() });
}

/**
 * Get current time step for TOTP (30-second window).
 */
function getCurrentTimeStep(): number {
  return Math.floor(Date.now() / 30000);
}

/**
 * Verify a code against the secret using a simple HMAC-based check.
 * In production this would use proper TOTP (RFC 6238).
 */
async function verifyCode(secret: string, code: string, timeStep: number): Promise<boolean> {
  // Simplified: derive a value from secret + timestamp and compare
  const hash = await simpleHmacSha256(secret, String(timeStep));
  const value = parseInt(hash.slice(0, 8), 16) % 1_000_000;
  return String(value).padStart(6, '0') === code;
}

/**
 * Simple HMAC-SHA256 placeholder (production would use crypto.subtle).
 */
async function simpleHmacSha256(key: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(key);
  const msgData = encoder.encode(message);

  // XOR key to create derived key
  const innerKey = new Uint8Array(64);
  const outerKey = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    innerKey[i] = keyData[i % keyData.length] ^ 0x36;
    outerKey[i] = keyData[i % keyData.length] ^ 0x5c;
  }

  // Simple hash-based verification
  const combined = new Uint8Array(innerKey.length + msgData.length);
  combined.set(innerKey);
  combined.set(msgData, innerKey.length);

  const digest = await crypto.subtle.digest('SHA-256', combined);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}
