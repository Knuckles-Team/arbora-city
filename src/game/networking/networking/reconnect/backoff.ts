// <GAME-NETWORKING-RECONNECT-R002>
/** Exponential backoff delays with a cap. */
export class ExponentialBackoff {
  private attempt = 0;
  private readonly baseMs: number;
  private readonly maxMs: number;
  constructor(baseMs = 500, maxMs = 30000) { this.baseMs = baseMs; this.maxMs = maxMs; }
  next(): number { const d = Math.min(this.maxMs, this.baseMs * 2 ** this.attempt); this.attempt += 1; return d; }
  reset(): void { this.attempt = 0; }
}
