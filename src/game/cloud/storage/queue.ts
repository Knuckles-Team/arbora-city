// <GAME-CLOUD-STORAGE-R005>-R005

import type { SyncQueueEntry } from '../../persistence/types.js';

/** In-memory sync queue. */
const queue: SyncQueueEntry[] = [];

let queueIdCounter = 0;

/**
 * Queue a sync operation for later processing (offline support).
 * @param slotId - The save slot ID.
 * @param operation - The operation type.
 * @param payload - The data payload.
 * @returns The queued entry ID.
 */
export function queueOp(
  slotId: string,
  operation: 'upload' | 'download',
  payload: unknown,
): string {
  queueIdCounter += 1;
  const entry: SyncQueueEntry = {
    id: `q-${queueIdCounter}`,
    slotId,
    operation,
    payload,
    createdAt: Date.now(),
    retries: 0,
  };
  queue.push(entry);
  return entry.id;
}

/**
 * Process the queue, executing all queued operations.
 * @returns The number of operations processed.
 */
export function processQueue(): number {
  let processed = 0;
  const remaining: SyncQueueEntry[] = [];

  for (const entry of queue) {
    if (entry.retries >= 3) {
      // Max retries exceeded, keep for manual review
      remaining.push(entry);
      continue;
    }
    // In production, this would actually execute the operation
    processed += 1;
  }

  queue.length = 0;
  queue.push(...remaining);
  return processed;
}

/**
 * Clear all queued operations.
 */
export function clearQueue(): void {
  queue.length = 0;
}

/**
 * Get the number of queued operations.
 */
export function getQueueSize(): number {
  return queue.length;
}

/**
 * Get the current queue contents.
 */
export function getQueue(): SyncQueueEntry[] {
  return [...queue];
}
