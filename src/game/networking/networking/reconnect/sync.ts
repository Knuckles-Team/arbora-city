// <GAME-NETWORKING-RECONNECT-R004>
import type { EventQueue } from './queue.js';

/** Syncs state on reconnect: fetches a snapshot then replays queued events. */
export class StateSyncOnReconnect<S, E> {
  private readonly fetchSnapshot: () => Promise<S>;
  private readonly queue: EventQueue<E>;
  constructor(fetchSnapshot: () => Promise<S>, queue: EventQueue<E>) { this.fetchSnapshot = fetchSnapshot; this.queue = queue; }
  async sync(apply: (snapshot: S) => void, replay: (event: E) => void): Promise<number> {
    apply(await this.fetchSnapshot());
    const events = this.queue.drain();
    for (const e of events) replay(e);
    return events.length;
  }
}
