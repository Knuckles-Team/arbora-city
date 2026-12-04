// <CITY-ONLINE-R002.4>
/** Exponential backoff delays with a cap. */
export class ExponentialBackoff {
  private attempt = 0;
  private readonly baseMs: number;
  private readonly maxMs: number;
  constructor(baseMs = 500, maxMs = 30000) { this.baseMs = baseMs; this.maxMs = maxMs; }
  next(): number { let factor = 1; for (let i = 0; i < this.attempt; i++) factor *= 2; const d = Math.min(this.maxMs, this.baseMs * factor); this.attempt += 1; return d; }
  reset(): void { this.attempt = 0; }
}
