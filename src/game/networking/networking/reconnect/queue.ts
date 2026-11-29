// <GAME-NETWORKING-RECONNECT-R003>
/** Queues network events raised while disconnected and replays them in order. */
export class EventQueue<T> {
  private readonly events: T[] = [];
  private readonly limit: number;
  constructor(limit = 256) { this.limit = limit; }
  enqueue(event: T): void { if (this.events.length >= this.limit) this.events.shift(); this.events.push(event); }
  drain(): T[] { return this.events.splice(0, this.events.length); }
  get size(): number { return this.events.length; }
}
