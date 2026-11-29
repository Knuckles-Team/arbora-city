// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification display module — manages rendering and lifecycle

import { type NotificationEntry, type NotificationOptions, createAndShowNotification, renderNotification } from './create.js';

export interface DisplayConfig {
  maxVisible: number;
  stackOffset: number; // vertical offset between stacked notifications
}

export interface DisplayState {
  render: (entry: NotificationEntry) => HTMLElement;
  hide: (element: HTMLElement) => void;
  dispose: (element: HTMLElement) => void;
}

const DEFAULT_CONFIG: DisplayConfig = {
  maxVisible: 10,
  stackOffset: 60,
};

/**
 * Stacks visible notifications vertically.
 */
function positionStacked(el: HTMLElement, index: number, offset: number): void {
  el.style.bottom = `${(index + 1) * offset}px`;
}

/**
 * Manages notification display lifecycle (show, fade, remove).
 */
export function createNotificationDisplay(config: Partial<DisplayConfig> = {}): DisplayState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  let activeCount = 0;

  const state: DisplayState = {
    /**
     * Renders a notification entry on screen.
     */
    render: (entry: NotificationEntry): HTMLElement => {
      const el = renderNotification(entry);
      positionStacked(el, activeCount, cfg.stackOffset);
      activeCount++;

      if (entry.duration > 0) {
        setTimeout(() => {
          state.hide(el);
          state.dispose(el);
        }, entry.duration);
      }

      return el;
    },

    /**
     * Fades out a notification element.
     */
    hide: (element: HTMLElement): void => {
      element.style.opacity = '0';
    },

    /**
     * Removes a notification element from the DOM.
     */
    dispose: (element: HTMLElement): void => {
      setTimeout(() => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
        activeCount = Math.max(0, activeCount - 1);
      }, 300);
    },
  };
  return state;
}

/**
 * Convenience function to create, display, and auto-expire a notification.
 */
export function showNotification(options: NotificationOptions): NotificationEntry {
  const display = createNotificationDisplay();
  const entry = createAndShowNotification(options).entry;
  display.render(entry);
  return entry;
}
