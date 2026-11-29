// GAME-SERVER-PLAYERLIMIT-R002 — Player queue management

export interface QueueEntry {
  playerId: string;
  displayName: string;
  queuedAt: number;
}

/** Queue management — FIFO with priority support */
export class PlayerQueueManager {
  private readonly queue: QueueEntry[] = [];
  private readonly priorityQueue: QueueEntry[] = [];
  private readonly maxQueueLength: number;

  constructor(maxQueueLength: number = 50) {
    this.maxQueueLength = maxQueueLength;
  }

  /** Add a player to the queue */
  enqueue(playerId: string, displayName: string, priority = 0): { position: number; message: string } {
    if (this.queue.length + this.priorityQueue.length >= this.maxQueueLength) {
      return { position: -1, message: 'Queue is full' };
    }
    const entry: QueueEntry = { playerId, displayName, queuedAt: Date.now() };
    if (priority > 0) {
      this.priorityQueue.push(entry);
      this.priorityQueue.sort((a, b) => {
        // Sort by queuedAt (oldest first) within same priority tier
        return a.queuedAt - b.queuedAt;
      });
    } else {
      this.queue.push(entry);
    }
    const position = this.getQueueLength();
    return { position, message: `Position in queue: ${position}` };
  }

  /** Dequeue the next player (FIFO from priority queue, then normal queue) */
  dequeue(): QueueEntry | null {
    if (this.priorityQueue.length > 0) {
      return this.priorityQueue.shift() ?? null;
    }
    if (this.queue.length > 0) {
      return this.queue.shift() ?? null;
    }
    return null;
  }

  /** Remove a specific player from the queue */
  remove(playerId: string): boolean {
    const idx = this.queue.findIndex((e) => e.playerId === playerId);
    if (idx >= 0) { this.queue.splice(idx, 1); return true; }
    const idx2 = this.priorityQueue.findIndex((e) => e.playerId === playerId);
    if (idx2 >= 0) { this.priorityQueue.splice(idx2, 1); return true; }
    return false;
  }

  /** Get the queue position of a player */
  getPosition(playerId: string): number {
    let pos = 0;
    for (const e of this.priorityQueue) {
      if (e.playerId === playerId) return pos + 1;
      pos++;
    }
    for (const e of this.queue) {
      if (e.playerId === playerId) return pos + 1;
      pos++;
    }
    return -1;
  }

  /** Get all queued players */
  getAll(): QueueEntry[] {
    return [...this.priorityQueue, ...this.queue];
  }

  /** Clear the queue */
  clear(): void {
    this.queue.length = 0;
    this.priorityQueue.length = 0;
  }

  /** Total queue length */
  getQueueLength(): number {
    return this.queue.length + this.priorityQueue.length;
  }

  /** Get the estimated wait time (average 30 seconds per player in queue) */
  getEstimatedWaitMs(): number {
    return this.getQueueLength() * 30_000;
  }
}
