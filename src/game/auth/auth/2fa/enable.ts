// spec: GAME-AUTH-2FA-R001
// <GAME-AUTH-2FA-R001-001>
// <GAME-AUTH-2FA-R001-002>
// <GAME-AUTH-2FA-R001-003>

import type { PlayerId, DeviceId, IpAddress, UserAgent } from '../types.js';
import { generateRecoveryCodes } from './recovery.js';

interface TwoFaState {
  enabled: boolean;
  secret: string;
  verified: boolean;
  enabledAt: number;
}

interface Player2FaRecord {
  state: TwoFaState;
  deviceId: DeviceId;
  ipAddress: IpAddress;
  userAgent: UserAgent;
}

/** 2FA state store keyed by player ID */
const store = new Map<PlayerId, Player2FaRecord>();

/**
 * Enable two-factor authentication for a player account.
 * @param playerId - The player to enable 2FA for
 * @param deviceId - Device requesting 2FA
 * @param ipAddress - Client IP address
 * @param userAgent - Client user-agent string
 * @returns The 2FA secret and generated recovery codes
 */
export function enableTwoFa(
  playerId: PlayerId,
  deviceId: DeviceId,
  ipAddress: IpAddress,
  userAgent: UserAgent,
): { secret: string; recoveryCodes: string[]; enabledAt: number } {
  const secret = generateSecret();
  const recoveryCodes = generateRecoveryCodes(playerId, 8);

  store.set(playerId, {
    state: {
      enabled: true,
      secret,
      verified: false,
      enabledAt: Date.now(),
    },
    deviceId,
    ipAddress,
    userAgent,
  });

  return { secret, recoveryCodes, enabledAt: Date.now() };
}

/**
 * Check if 2FA is enabled for a player.
 */
export function isTwoFaEnabled(playerId: PlayerId): boolean {
  const record = store.get(playerId);
  return record?.state.enabled ?? false;
}

/**
 * Mark 2FA as verified after successful code entry.
 */
export function markVerified(playerId: PlayerId): void {
  const record = store.get(playerId);
  if (record) {
    record.state.verified = true;
    store.set(playerId, record);
  }
}

/**
 * Get whether 2FA is verified (post-login).
 */
export function isVerified(playerId: PlayerId): boolean {
  return store.get(playerId)?.state.verified ?? false;
}

/**
 * Get the 2FA state for a player.
 */
export function getTwoFaState(playerId: PlayerId): { enabled: boolean; verified: boolean } | null {
  const record = store.get(playerId);
  if (!record) return null;
  return { enabled: record.state.enabled, verified: record.state.verified };
}

/**
 * Clear 2FA state (test helper).
 */
export function clearAllState(): void {
  store.clear();
}

/**
 * Generate a cryptographically secure 2FA secret.
 */
function generateSecret(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  // Base32 encode
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let result = '';
  for (let i = 0; i < bytes.length; i += 5) {
    const chunk = (bytes[i] << 16) | (bytes[i + 1] << 8) | (bytes[i + 2]);
    result += alphabet[(chunk >> 18) & 0x1f];
    result += alphabet[(chunk >> 13) & 0x1f];
    result += alphabet[(chunk >> 8) & 0x1f];
    result += alphabet[(chunk >> 3) & 0x1f];
    if (i + 3 < bytes.length) result += alphabet[(chunk << 2) & 0x1f & 0x1f];
    if (i + 4 < bytes.length) result += alphabet[((chunk << 7) >> 3) & 0x1f & 0x1f];
  }
  return result;
}
