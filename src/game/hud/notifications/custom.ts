// Allow custom text for notifications
// GAME-HUD-NOTIFICATIONS-R006

import { type Notification } from '../types';

export interface CustomTextOptions {
  text: string;
  maxLength?: number;
}

/**
 * Set custom text for a notification.
 * The game allows custom text for notifications.
 */
export function setNotificationText(
  notifications: Notification[],
  id: string,
  options: CustomTextOptions,
): Notification[] {
  const { text, maxLength = 256 } = options;

  const notification = notifications.find((n) => n.id === id);
  if (notification) {
    notification.text = text.length > maxLength ? text.substring(0, maxLength) : text;
  }

  return notifications;
}

/**
 * Create a notification with custom text.
 */
export function createCustomNotification(
  text: string,
  options?: { id?: string; maxLength?: number },
): Notification {
  const { id, maxLength = 256 } = options ?? {};
  return {
    id: id ?? `notif-custom-${Date.now()}`,
    type: 'info',
    priority: 'normal',
    text: maxLength && text.length > maxLength ? text.substring(0, maxLength) : text,
    timestamp: Date.now(),
    visible: true,
    autoDismissAfter: 5000,
    dismissed: false,
  };
}

/**
 * Truncate text to a given max length.
 */
export function truncateText(text: string, maxLength: number): string {
  return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
}
