// Classify a notification as info/warning/error
// GAME-HUD-NOTIFICATION-TYPES-R001

import { type NotificationType, type Notification } from '../types';

export interface ClassificationOptions {
  message?: string;
  severity?: number; // 0-100 scale
  tags?: string[];
}

/**
 * Classify a notification as info/warning/error.
 * The game classifies a notification as info/warning/error.
 */
export function classifyNotification(
  notification: Notification,
  options?: ClassificationOptions,
): Notification {
  const { severity = 0, message = notification.text } = options ?? {};

  // Classify based on severity
  if (severity >= 70) {
    notification.type = 'error';
  } else if (severity >= 40) {
    notification.type = 'warning';
  } else {
    notification.type = 'info';
  }

  // Auto-classify based on message keywords
  const errorKeywords = ['error', 'fail', 'critical', 'lost', 'dead'];
  const warningKeywords = ['warn', 'caution', 'warning', 'low', 'danger'];

  const lowerMessage = message.toLowerCase();
  if (errorKeywords.some((kw) => lowerMessage.includes(kw))) {
    notification.type = 'error';
  } else if (warningKeywords.some((kw) => lowerMessage.includes(kw))) {
    notification.type = 'warning';
  }

  return notification;
}

/**
 * Classify without modifying the original.
 */
export function getNotificationType(
  options?: ClassificationOptions,
): NotificationType {
  const { severity = 0 } = options ?? {};

  if (severity >= 70) return 'error';
  if (severity >= 40) return 'warning';
  return 'info';
}

/**
 * Get all available notification types.
 */
export function getNotificationTypes(): NotificationType[] {
  return ['info', 'warning', 'error'];
}
