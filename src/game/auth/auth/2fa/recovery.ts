// spec: GAME-AUTH-2FA-R003
// spec: GAME-AUTH-2FA-R004
// <GAME-AUTH-2FA-R003-001>
// <GAME-AUTH-2FA-R003-002>
// <GAME-AUTH-2FA-R003-003>
// <GAME-AUTH-2FA-R004-001>
// <GAME-AUTH-2FA-R004-002>
// <GAME-AUTH-2FA-R004-003>

import type { PlayerId, RecoveryCodeEntry } from '../types.js';

/** Recovery code entries keyed by player ID */
const recoveryStore = new Map<PlayerId, RecoveryCodeEntry[]>();

/**
 * Generate recovery codes for two-factor authentication recovery.
 * @param playerId - The player to generate codes for
 * @param count - Number of codes to generate (default 8)
 * @returns Array of recovery codes
 */
export function generateRecoveryCodes(playerId: PlayerId, count: number = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    codes.push(generateRecoveryCode());
  }

  const entries: RecoveryCodeEntry[] = codes.map(code => ({
    code,
    consumed: false,
  }));

  recoveryStore.set(playerId, entries);
  return codes;
}

/**
 * Use a recovery code as an alternative to a time-based code.
 * Recovery codes are single-use.
 * @param playerId - The player using the code
 * @param code - The recovery code to consume
 * @returns true if the code was valid and consumed, false otherwise
 */
export function useRecoveryCode(playerId: PlayerId, code: string): boolean {
  const entries = recoveryStore.get(playerId);
  if (!entries) {
    return false;
  }

  for (const entry of entries) {
    if (entry.code === code && !entry.consumed) {
      entry.consumed = true;
      entry.consumedAt = Date.now();
      recoveryStore.set(playerId, entries);
      return true;
    }
  }

  return false;
}

/**
 * Check if a recovery code is valid (not consumed, not used).
 */
export function isValidRecoveryCode(playerId: PlayerId, code: string): boolean {
  const entries = recoveryStore.get(playerId);
  if (!entries) return false;
  return entries.some(e => e.code === code && !e.consumed);
}

/**
 * Get remaining recovery codes for a player.
 */
export function getRemainingCount(playerId: PlayerId): number {
  const entries = recoveryStore.get(playerId);
  if (!entries) return 0;
  return entries.filter(e => !e.consumed).length;
}

/**
 * Clear all recovery codes (test helper).
 */
export function clearAllCodes(): void {
  recoveryStore.clear();
}

/**
 * Generate a single recovery code (8-character alphanumeric).
 */
function generateRecoveryCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}
