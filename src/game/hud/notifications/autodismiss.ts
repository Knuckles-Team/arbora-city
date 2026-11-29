// Auto-dismiss a notification after a timeout
// GAME-HUD-NOTIFICATIONS-R003

import { type Notification } from '../types';

export interface AutoDismissOptions {
  currentTime: number;
}

/**
 * Auto-dismiss notifications after their timeout.
 * The game dismisses a notification after a timeout.
 */
export function autoDismissNotifications(
  notifications: Notification[],
  options: AutoDismissOptions,
): Notification[] {
  const { currentTime } = options;

  for (const notification of notifications) {
    if (!notification.visible || notification.dismissed) continue;

    const age = currentTime - notification.timestamp;
    if (age >= notification.autoDismissAfter) {
      notification.dismissed = true;
      notification.visible = false;
    }
  }

  return notifications;
}

/**
 * Clean up fully dismissed notifications.
 */
export function cleanupDismissed(
  notifications: Notification[],
): Notification[] {
  return notifications.filter((n) => n.visible || !n.dismissed);
}

/**
 * Get remaining time for a notification.
 */
export function getRemainingTime(
  notification: Notification,
  currentTime: number,
): number {
  if (!notification.visible || notification.dismissed) return 0;
  const elapsed = currentTime - notification.timestamp;
  return Math.max(0, notification.autoDismissAfter - elapsed);
}
