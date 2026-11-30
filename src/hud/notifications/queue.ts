// Queue notifications for sequential display
// GAME-HUD-NOTIFICATIONS-R004

import { Notification, NotificationPriority } from '../types.ts';

export interface QueueOptions {
  maxQueueSize: number;
  priorityGap: number; // ms gap between priority levels
}

/**
 * Queue notifications for sequential display.
 * The game queues notifications for sequential display.
 */
export function queueNotification(
  queue: Notification[],
  notification: Notification,
  options?: QueueOptions,
): Notification[] {
  const { maxQueueSize = 10 } = options ?? {};

  if (queue.length >= maxQueueSize) {
    queue.shift(); // Remove oldest
  }

  queue.push(notification);
  return queue;
}

/**
 * Peek at the next notification in the queue.
 */
export function peekNextNotification(
  queue: Notification[],
): Notification | null {
  return queue.length > 0 ? { ...queue[0] } : null;
}

/**
 * Dequeue the next notification.
 */
export function dequeueNext(
  queue: Notification[],
): Notification | null {
  if (queue.length === 0) return null;
  const next = queue.shift()!;
  return next;
}

/**
 * Check if the queue is empty.
 */
export function isQueueEmpty(queue: Notification[]): boolean {
  return queue.length === 0;
}

/**
 * Get the queue size.
 */
export function getQueueSize(queue: Notification[]): number {
  return queue.length;
}
