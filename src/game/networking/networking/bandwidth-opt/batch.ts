// <GAME-NETWORKING-BW-OPT-R003>
/** Batches messages until a size or count limit is reached. */
export class MessageBatch {
  private pending: Uint8Array[] = [];
  private size = 0;
  private readonly maxBytes: number;
  private readonly maxMessages: number;
  constructor(maxBytes = 1200, maxMessages = 32) { this.maxBytes = maxBytes; this.maxMessages = maxMessages; }
  /** Add a message; returns a full batch to send when a limit is hit, else null. */
  add(msg: Uint8Array): Uint8Array[] | null {
    let flushed: Uint8Array[] | null = null;
    if (this.pending.length > 0 && (this.size + msg.length > this.maxBytes || this.pending.length >= this.maxMessages)) flushed = this.flush();
    this.pending.push(msg); this.size += msg.length;
    return flushed;
  }
  flush(): Uint8Array[] { const out = this.pending; this.pending = []; this.size = 0; return out; }
}
