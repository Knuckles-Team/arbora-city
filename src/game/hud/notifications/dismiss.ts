// Dismiss a notification manually
// GAME-HUD-NOTIFICATIONS-R002

import { type Notification } from '../types';

/**
 * Dismiss a notification manually.
 * The game dismisses a notification manually.
 */
export function dismissNotification(
  notifications: Notification[],
  id: string,
): Notification[] {
  const index = notifications.findIndex((n) => n.id === id);
  if (index >= 0) {
    notifications[index].dismissed = true;
    notifications[index].visible = false;
  }
  return notifications;
}

/**
 * Dismiss all notifications.
 */
export function dismissAll(
  notifications: Notification[],
): Notification[] {
  notifications.forEach((n) => {
    n.dismissed = true;
    n.visible = false;
  });
  return notifications;
}

/**
 * Dismiss a notification by index.
 */
export function dismissByIndex(
  notifications: Notification[],
  index: number,
): Notification[] {
  if (index >= 0 && index < notifications.length) {
    notifications[index].dismissed = true;
    notifications[index].visible = false;
  }
  return notifications;
}

/**
 * Check if a notification can be dismissed.
 */
export function canDismiss(notification: Notification): boolean {
  return notification.visible && !notification.dismissed;
}
