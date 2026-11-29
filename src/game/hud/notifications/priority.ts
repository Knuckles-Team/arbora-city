// Show a high-priority notification immediately
// GAME-HUD-NOTIFICATIONS-R005

import { type Notification, type NotificationPriority } from '../types';

export interface PriorityOptions {
  priority: NotificationPriority;
  maxConcurrent: number;
}

/**
 * Show a high-priority notification immediately.
 * The game shows a high-priority notification immediately.
 */
export function insertPriorityNotification(
  notifications: Notification[],
  notification: Notification,
  options?: PriorityOptions,
): Notification[] {
  const { priority = 'normal', maxConcurrent = 5 } = options ?? {};

  // Insert at the front for high/critical priority
  if (priority === 'critical' || priority === 'high') {
    notifications.unshift(notification);
  } else {
    notifications.push(notification);
  }

  // Enforce max concurrent
  if (notifications.length > maxConcurrent) {
    notifications.splice(0, notifications.length - maxConcurrent);
  }

  return notifications;
}

/**
 * Promote a notification's priority.
 */
export function promoteNotification(
  notification: Notification,
  newPriority: NotificationPriority,
): Notification {
  notification.priority = newPriority;

  if (newPriority === 'critical') {
    notification.autoDismissAfter = 8000;
  } else if (newPriority === 'high') {
    notification.autoDismissAfter = 6000;
  } else {
    notification.autoDismissAfter = 5000;
  }

  return notification;
}

/**
 * Get priority level as a number for comparison.
 */
export function getPriorityLevel(priority: NotificationPriority): number {
  const levels: Record<NotificationPriority, number> = {
    low: 0,
    normal: 1,
    high: 2,
    critical: 3,
  };
  return levels[priority] ?? 0;
}
