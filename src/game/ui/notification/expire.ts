// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification auto-expiration module

import { type NotificationEntry } from './create.js';
import { dismissIfExpired } from './dismiss.js';

export interface ExpirationConfig {
  checkIntervalMs: number;
}

export interface ExpirationState {
  timerId: ReturnType<typeof setInterval> | null;
  stop: () => void;
  tick: (now?: number) => number;
}

const DEFAULT_CONFIG: ExpirationConfig = {
  checkIntervalMs: 1000,
};

/**
 * Auto-expires notifications whose duration has elapsed.
 * Returns the count of expired notifications.
 */
export function tickExpiration(
  entries: NotificationEntry[],
  now: number = Date.now(),
): number {
  let expiredCount = 0;
  for (const entry of entries) {
    if (!entry.dismissed && dismissIfExpired(entry, now)) {
      expiredCount++;
    }
  }
  return expiredCount;
}

/**
 * Starts an automatic expiration checker.
 * Returns a state object with a stop method.
 */
export function startAutoExpiration(
  entries: NotificationEntry[],
  callback: (expiredEntry: NotificationEntry) => void,
  config: Partial<ExpirationConfig> = {},
): ExpirationState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  let timerId: ReturnType<typeof setInterval> | null = null;

  const tick = (now: number = Date.now()): number => {
    let expiredCount = 0;
    for (const entry of entries) {
      if (!entry.dismissed && dismissIfExpired(entry, now)) {
        expiredCount++;
        callback(entry);
      }
    }
    return expiredCount;
  };

  timerId = setInterval(() => {
    tick();
  }, cfg.checkIntervalMs);

  return {
    timerId,
    stop: () => {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    },
    tick,
  };
}
