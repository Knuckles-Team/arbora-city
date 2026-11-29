// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification dismissal module

import { type NotificationEntry } from './create.js';

export interface DismissResult {
  success: boolean;
  notificationId?: string;
  reason?: string;
}

/**
 * Dismisses a notification by ID.
 */
export function dismissNotification(
  entry: NotificationEntry,
  _now: number = Date.now(),
): DismissResult {
  if (entry.dismissed) {
    return { success: false, notificationId: entry.id, reason: 'already_dismissed' };
  }

  entry.dismissed = true;
  return { success: true, notificationId: entry.id };
}

/**
 * Dismisses a notification if it has expired by the given time.
 * Returns false if the notification is still valid.
 */
export function dismissIfExpired(entry: NotificationEntry, now: number = Date.now()): boolean {
  if (entry.duration <= 0) {
    return false; // Permanent notifications don't auto-expire
  }

  if (now >= entry.expiresAt) {
    entry.dismissed = true;
    return true;
  }

  return false;
}

/**
 * Dismisses all notifications matching a given type.
 */
export function dismissByType(entries: NotificationEntry[], type: string): number {
  let count = 0;
  for (const entry of entries) {
    if (entry.type === type && !entry.dismissed) {
      entry.dismissed = true;
      count++;
    }
  }
  return count;
}

/**
 * Dismisses all notifications.
 */
export function dismissAll(entries: NotificationEntry[]): number {
  let count = 0;
  for (const entry of entries) {
    if (!entry.dismissed) {
      entry.dismissed = true;
      count++;
    }
  }
  return count;
}
