// spec: GAME-AUTH-RECOVERY-R006
// <GAME-AUTH-RECOVERY-R006-001>
// <GAME-AUTH-RECOVERY-R006-002>
// <GAME-AUTH-RECOVERY-R006-003>

import type { PlayerId, IpAddress, UserAgent, DeviceId, LoginHistoryEntry, LocationInfo } from '../types.js';

/** Login history store keyed by player ID */
const historyStore = new Map<PlayerId, LoginHistoryEntry[]>();

const MAX_HISTORY = 50;

/**
 * Record a login event in the player's history.
 */
export function recordLogin(
  playerId: PlayerId,
  ipAddress: IpAddress,
  userAgent: UserAgent,
  deviceId: DeviceId,
  success: boolean,
  location?: LocationInfo,
): void {
  const history = historyStore.get(playerId) ?? [];
  history.push({
    timestamp: Date.now(),
    ipAddress,
    userAgent,
    deviceId,
    success,
    location,
  });

  // Trim to max entries (keep newest)
  if (history.length > MAX_HISTORY) {
    historyStore.set(playerId, history.slice(-MAX_HISTORY));
  } else {
    historyStore.set(playerId, history);
  }
}

/**
 * Review a player's recent login history.
 * @param playerId - The player
 * @param limit - Maximum entries to return (default 10)
 * @returns Recent login history entries
 */
export function getLoginHistory(playerId: PlayerId, limit: number = 10): LoginHistoryEntry[] {
  const history = historyStore.get(playerId) ?? [];
  return history.slice(-limit).reverse();
}

/**
 * Check for suspicious login patterns.
 */
export function isSuspiciousLogin(playerId: PlayerId, ipAddress: IpAddress): boolean {
  const history = historyStore.get(playerId) ?? [];
  const lastHour = history.filter(e => Date.now() - e.timestamp < 3600_000);

  // Multiple failed logins from same IP
  const failedFromIp = lastHour.filter(e => !e.success && e.ipAddress === ipAddress);
  if (failedFromIp.length >= 3) return true;

  return false;
}

/**
 * Get the number of login events for a player.
 */
export function getLoginCount(playerId: PlayerId): number {
  return historyStore.get(playerId)?.length ?? 0;
}

/**
 * Register login history entries for a player (bulk).
 */
export function registerHistory(playerId: PlayerId, entries: LoginHistoryEntry[]): void {
  const existing = historyStore.get(playerId) ?? [];
  historyStore.set(playerId, [...existing, ...entries]);
}

/**
 * Clear all login history (test helper).
 */
export function clearAllHistory(): void {
  historyStore.clear();
}
