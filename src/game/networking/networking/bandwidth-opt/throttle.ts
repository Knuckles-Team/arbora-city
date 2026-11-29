// <GAME-NETWORKING-BW-OPT-R004>
/** Token-bucket bandwidth throttle in bytes per second. */
export class BandwidthThrottle {
  private tokens: number;
  private last: number;
  private readonly rate: number;
  constructor(bytesPerSecond: number, now = Date.now()) { this.rate = bytesPerSecond; this.tokens = bytesPerSecond; this.last = now; }
  /** Try to spend `bytes`; returns false when over budget. */
  tryConsume(bytes: number, now = Date.now()): boolean {
    this.tokens = Math.min(this.rate, this.tokens + ((now - this.last) / 1000) * this.rate);
    this.last = now;
    if (bytes > this.tokens) return false;
    this.tokens -= bytes;
    return true;
  }
}
