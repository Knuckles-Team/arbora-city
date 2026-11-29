// Assign a type-specific icon to a notification
// GAME-HUD-NOTIFICATION-TYPES-R002

import { type NotificationType } from '../types';

/**
 * Get an icon for a specific notification type.
 * The game assigns a type-specific icon to a notification.
 */
export function getNotificationIcon(type: NotificationType): string {
  const icons: Record<NotificationType, string> = {
    info: '\u24D8',   // circled letter I
    warning: '\u26A0', // warning triangle
    error: '\u2716',   // cross mark
  };
  return icons[type] ?? '\u24D8';
}

/**
 * Assign an icon to a notification.
 */
export function assignNotificationIcon(
  notification: { type: NotificationType; icon?: string },
): { type: NotificationType; icon: string } {
  if (!notification.icon) {
    notification.icon = getNotificationIcon(notification.type);
  }
  return { type: notification.type, icon: notification.icon };
}

/**
 * Get a colored emoji for a type.
 */
export function getTypeEmoji(type: NotificationType): string {
  const emojis: Record<NotificationType, string> = {
    info: '\u2754',    // white question mark
    warning: '\u26A0\uFE0F', // warning
    error: '\u274C',   // cross mark
  };
  return emojis[type] ?? '\u2754';
}
