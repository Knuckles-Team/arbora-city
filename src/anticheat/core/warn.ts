// spec: GAME-ANTICHEAT-CORE-R005
// Warning — issues a warning for detected suspicious behavior.

import type { Warning, WarningResult } from './types.js';

/** Maximum warnings before automatic ban */
export const MAX_WARNINGS_BEFORE_BAN = 3;

interface WarningStore {
  [playerId: string]: number;
}

/**
 * Issues a warning to a player.
 * Returns the warning result with whether a warning was issued.
 */
export function issueWarning(
  playerId: string,
  reason: string,
  store: WarningStore,
): WarningResult {
  const warningNumber = (store[playerId] ?? 0) + 1;
  store[playerId] = warningNumber;

  const warning: Warning = {
    playerId,
    message: `Warning ${warningNumber}: ${reason}`,
    reason,
    timestamp: Date.now(),
    warningNumber,
  };

  return { issued: true, warning };
}

/**
 * Checks if a player has reached the maximum warning threshold.
 */
export function exceedsWarningThreshold(store: WarningStore, playerId: string): boolean {
  return (store[playerId] ?? 0) >= MAX_WARNINGS_BEFORE_BAN;
}

/**
 * Gets the current warning count for a player.
 */
export function getWarningCount(store: WarningStore, playerId: string): number {
  return store[playerId] ?? 0;
}

/**
 * Resets the warning count for a player.
 */
export function clearWarnings(store: WarningStore, playerId: string): void {
  delete store[playerId];
}
