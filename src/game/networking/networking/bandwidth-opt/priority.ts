// <GAME-NETWORKING-BW-OPT-R005>
/** Orders messages by priority (higher first), FIFO within a priority. */
export class MessagePrioritizer<T> {
  private readonly items: { priority: number; seq: number; value: T }[] = [];
  private seq = 0;
  push(value: T, priority: number): void { this.items.push({ priority, seq: this.seq++, value }); }
  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    let best = 0;
    for (let i = 1; i < this.items.length; i++) {
      const a = this.items[i]!; const b = this.items[best]!;
      if (a.priority > b.priority || (a.priority === b.priority && a.seq < b.seq)) best = i;
    }
    return this.items.splice(best, 1)[0]!.value;
  }
  get size(): number { return this.items.length; }
}
