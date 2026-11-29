// GAME-NETWORKING-BANDWIDTH-R005 — Message priority
// Prioritize critical messages over less important ones during congestion.

/** Message priority levels. 0 = highest priority. */
export const Priority = {
  Critical: 0, // Death, connection events
  High: 1, // Movement, combat
  Medium: 2, // Position updates
  Low: 3, // Chat, ambient
} as const;
export type Priority = (typeof Priority)[keyof typeof Priority];

/**
 * A priority-ordered queue for game messages.
 * Critical messages are always dequeued first.
 */
export class MessagePriorityQueue {
  private buckets: Map<number, Array<{ data: Uint8Array; sentAt: number }>>;
  private readonly maxPerBucket: number;

  constructor(maxPerBucket = 100) {
    this.buckets = new Map();
    for (let i = 0; i <= 7; i++) {
      this.buckets.set(i, []);
    }
    this.maxPerBucket = maxPerBucket;
  }

  /**
   * Enqueue a message with the given priority.
   * Returns false if the bucket is full (oldest dropped).
   */
  enqueue(data: Uint8Array, priority: number): boolean {
    const p = Math.max(0, Math.min(7, priority));
    const bucket = this.buckets.get(p)!;

    if (bucket.length >= this.maxPerBucket) {
      // Drop oldest (lowest priority in bucket = later dequeue)
      bucket.shift();
    }

    bucket.push({ data, sentAt: Date.now() });
    return true;
  }

  /**
   * Dequeue the highest-priority message (lowest priority number).
   * Returns null if all buckets are empty.
   */
  dequeue(): Uint8Array | null {
    for (let p = 0; p <= 7; p++) {
      const bucket = this.buckets.get(p)!;
      if (bucket.length > 0) {
        const entry = bucket.shift()!;
        return entry.data;
      }
    }
    return null;
  }

  /**
   * Dequeue all messages up to (and including) the given priority.
   * Returns all dequeued messages as an array.
   */
  dequeueUpTo(priority: number): Uint8Array[] {
    const results: Uint8Array[] = [];
    for (let p = 0; p <= Math.min(7, Math.max(0, priority)); p++) {
      const bucket = this.buckets.get(p)!;
      while (bucket.length > 0) {
        results.push(bucket.shift()!.data);
      }
    }
    return results;
  }

  /**
   * Get the total number of queued messages.
   */
  getQueueSize(): number {
    let total = 0;
    for (const bucket of this.buckets.values()) {
      total += bucket.length;
    }
    return total;
  }

  /**
   * Get the count of messages at each priority level.
   */
  getPriorityCounts(): Record<number, number> {
    const counts: Record<number, number> = {};
    for (let p = 0; p <= 7; p++) {
      counts[p] = (this.buckets.get(p) || []).length;
    }
    return counts;
  }

  /**
   * Clear the queue.
   */
  clear(): void {
    for (const bucket of this.buckets.values()) {
      bucket.length = 0;
    }
  }

  /**
   * Remove stale messages (older than maxAgeMs).
   * Returns the number of removed messages.
   */
  removeStale(maxAgeMs: number): number {
    let removed = 0;
    const now = Date.now();
    for (const bucket of this.buckets.values()) {
      for (let i = bucket.length - 1; i >= 0; i--) {
        if (now - bucket[i].sentAt > maxAgeMs) {
          bucket.splice(i, 1);
          removed++;
        }
      }
    }
    return removed;
  }
}
