// spec: GAME-ANTICHEAT-CORE-R006
// Ban — bans a player for confirmed cheating.

import type { BanAction, BanResult, SeverityLevel, WarningStore } from './types.js';

/** Minimum duration for a temporary ban in seconds */
export const MIN_BAN_DURATION_SECONDS = 600;
/** Maximum duration for a temporary ban in seconds */
export const MAX_BAN_DURATION_SECONDS = 2592000; // 30 days

/**
 * Bans a player for confirmed cheating.
 * Returns the ban result with the ban action.
 */
export function banPlayer(
  playerId: string,
  reason: string,
  severity: SeverityLevel,
): BanResult {
  let duration: number;
  let banType: 'TEMPORARY' | 'PERMANENT';

  if (severity === 'CRITICAL') {
    banType = 'PERMANENT';
    duration = 0;
  } else {
    banType = 'TEMPORARY';
    duration = severity === 'HIGH' ? 3600 : MIN_BAN_DURATION_SECONDS;
  }

  const ban: BanAction = {
    playerId,
    reason,
    duration,
    banType,
    timestamp: Date.now(),
    severity,
  };

  return { banned: true, ban };
}

/**
 * Checks if a temporary ban has expired.
 */
export function isBanExpired(ban: BanAction, now: number): boolean {
  if (ban.banType === 'PERMANENT') return false;
  return now > ban.timestamp + ban.duration * 1000;
}

/**
 * Determines the appropriate severity based on warning count.
 */
export function severityFromWarnings(
  warningCount: number,
  severity: SeverityLevel,
): SeverityLevel {
  if (warningCount >= 3) return 'CRITICAL';
  if (warningCount >= 2) return severity === 'HIGH' ? 'CRITICAL' : 'HIGH';
  return severity;
}
