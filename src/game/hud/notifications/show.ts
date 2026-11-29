// Show a notification on the HUD
// GAME-HUD-NOTIFICATIONS-R001

import { type Notification, type NotificationPriority } from '../types';

export interface ShowOptions {
  text: string;
  type?: 'info' | 'warning' | 'error';
  priority?: NotificationPriority;
  icon?: string;
  autoDismissAfter?: number;
  maxConcurrent?: number;
}

/**
 * Show a notification on the HUD.
 * The game shows a notification on the HUD.
 */
export function showNotification(
  notifications: Notification[],
  options: ShowOptions,
): Notification[] {
  const {
    text,
    type = 'info',
    priority = 'normal',
    icon,
    autoDismissAfter = 5000,
    maxConcurrent = 5,
  } = options;

  const notification: Notification = {
    id: generateNotificationId(),
    type,
    priority,
    text,
    icon,
    timestamp: Date.now(),
    visible: true,
    autoDismissAfter,
    dismissed: false,
  };

  notifications.push(notification);

  // Enforce max concurrent
  if (notifications.length > maxConcurrent) {
    notifications.splice(0, notifications.length - maxConcurrent);
  }

  return notifications;
}

/**
 * Get visible notifications.
 */
export function getVisibleNotifications(
  notifications: Notification[],
): Notification[] {
  return notifications.filter(
    (n) => n.visible && !n.dismissed,
  );
}

/**
 * Check if a notification with the given ID exists and is visible.
 */
export function isNotificationVisible(
  notifications: Notification[],
  id: string,
): boolean {
  const n = notifications.find((n) => n.id === id);
  return (n?.visible && !n.dismissed) ?? false;
}

let _notificationCounter = 0;

function generateNotificationId(): string {
  _notificationCounter += 1;
  return `notif-${_notificationCounter}`;
}
