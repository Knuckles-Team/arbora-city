// Order notifications by type priority
// GAME-HUD-NOTIFICATION-TYPES-R003

import { type NotificationType, type Notification } from '../types';

/**
 * Order notifications by type priority.
 * The game orders notifications by type priority.
 */
export function sortNotificationsByPriority(
  notifications: Notification[],
): Notification[] {
  return [...notifications].sort((a, b) => {
    const priorityA = getPriorityValue(a.type);
    const priorityB = getPriorityValue(b.type);
    return priorityB - priorityA; // Highest priority first
  });
}

/**
 * Get the priority value for a notification type.
 */
export function getPriorityValue(type: NotificationType): number {
  const values: Record<NotificationType, number> = {
    error: 3,
    warning: 2,
    info: 1,
  };
  return values[type] ?? 0;
}

/**
 * Filter notifications by type priority threshold.
 */
export function filterByPriority(
  notifications: Notification[],
  minPriority: NotificationType,
): Notification[] {
  const minLevel = getPriorityValue(minPriority);
  return notifications.filter(
    (n) => getPriorityValue(n.type) >= minLevel,
  );
}
