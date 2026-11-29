// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification queue management

import { type NotificationEntry } from './create.js';

export interface QueueConfig {
  maxSize: number;
}

export interface QueuedNotification {
  entry: NotificationEntry;
  rendered: boolean;
}

export interface NotificationQueueState {
  enqueue: (entry: NotificationEntry) => boolean;
  dequeue: () => NotificationEntry | undefined;
  peek: () => NotificationEntry | undefined;
  size: () => number;
  clear: () => void;
  entries: () => NotificationEntry[];
}

const DEFAULT_CONFIG: QueueConfig = {
  maxSize: 100,
};

/**
 * FIFO notification queue.
 */
export function createNotificationQueue(config: Partial<QueueConfig> = {}): NotificationQueueState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const queue: QueuedNotification[] = [];

  return {
    /**
     * Adds a notification to the end of the queue.
     * Returns false if the queue is full.
     */
    enqueue: (entry: NotificationEntry): boolean => {
      if (queue.length >= cfg.maxSize) {
        // Drop oldest
        queue.shift();
      }
      queue.push({ entry, rendered: false });
      return true;
    },

    /**
     * Removes and returns the first notification from the queue.
     */
    dequeue: (): NotificationEntry | undefined => {
      if (queue.length === 0) {
        return undefined;
      }
      const next = queue.shift()!;
      next.rendered = true;
      return next.entry;
    },

    /**
     * Returns the first notification without removing it.
     */
    peek: (): NotificationEntry | undefined => {
      return queue.length > 0 ? queue[0].entry : undefined;
    },

    /**
     * Returns the current queue size.
     */
    size: (): number => queue.length,

    /**
     * Clears all queued notifications.
     */
    clear: (): void => {
      queue.length = 0;
    },

    /**
     * Returns all queued entries (read-only).
     */
    entries: (): NotificationEntry[] => queue.map((q) => q.entry),
  };
}
