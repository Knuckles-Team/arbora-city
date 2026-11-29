// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification creation module

import { createElement, createOverlay, showOverlay } from '../dom.ts';

export type NotificationType = 'info' | 'warning' | 'success' | 'error';

export interface NotificationOptions {
  message: string;
  type?: NotificationType;
  duration?: number; // milliseconds, 0 = permanent
  position?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export interface NotificationEntry {
  id: string;
  message: string;
  type: NotificationType;
  duration: number;
  position: string;
  createdAt: number;
  expiresAt: number;
  dismissed: boolean;
}

let nextNotificationId = 0;

/**
 * Creates a new notification entry.
 */
export function createNotification(options: NotificationOptions): NotificationEntry {
  const id = `notif-${++nextNotificationId}`;
  const now = Date.now();
  const duration = options.duration ?? 5000;
  const position = options.position ?? 'top-right';

  return {
    id,
    message: options.message,
    type: options.type ?? 'info',
    duration,
    position,
    createdAt: now,
    expiresAt: now + duration,
    dismissed: false,
  };
}

/**
 * Renders a notification DOM element.
 */
export function renderNotification(notification: NotificationEntry): HTMLElement {
  const { type, message } = notification;
  const colors: Record<NotificationType, string> = {
    info: '#3b82f6',
    warning: '#f59e0b',
    success: '#22c55e',
    error: '#ef4444',
  };

  const el = createElement('div', [`notification`, `notification-${type}`], {
    'data-notification-id': notification.id,
    role: 'alert',
  });

  el.style.position = 'fixed';
  el.style.maxWidth = '320px';
  el.style.padding = '12px 16px';
  el.style.margin = '8px';
  el.style.backgroundColor = colors[type];
  el.style.color = '#ffffff';
  el.style.borderRadius = '4px';
  el.style.fontFamily = 'system-ui, sans-serif';
  el.style.fontSize = '14px';
  el.style.opacity = '0';
  el.style.transition = 'opacity 0.3s ease';
  el.style.zIndex = '9999';
  el.style.pointerEvents = 'none';

  // Position
  const positionStyles: Record<string, Record<string, string>> = {
    'top-right': { top: '0', right: '0' },
    'top-left': { top: '0', left: '0' },
    'top-center': { top: '0', left: '50%', transform: 'translateX(-50%)' },
    'bottom-right': { bottom: '0', right: '0' },
    'bottom-left': { bottom: '0', left: '0' },
    'bottom-center': { bottom: '0', left: '50%', transform: 'translateX(-50%)' },
  };
  const posStyles = positionStyles[position] ?? positionStyles['top-right'];
  for (const [key, value] of Object.entries(posStyles)) {
    el.style[key as keyof CSSStyleDeclaration] = value;
  }

  const textEl = createElement('span', ['notification-message']);
  textEl.textContent = message;
  el.appendChild(textEl);

  document.body.appendChild(el);

  // Fade in
  requestAnimationFrame(() => {
    el.style.opacity = '1';
  });

  return el;
}

/**
 * Creates and renders a notification.
 */
export function createAndShowNotification(options: NotificationOptions): { entry: NotificationEntry; element: HTMLElement } {
  const entry = createNotification(options);
  const element = renderNotification(entry);
  return { entry, element };
}
