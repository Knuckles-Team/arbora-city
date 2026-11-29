// GAME-NETWORKING-BANDWIDTH-R004 — Bandwidth throttling
// Throttle outgoing bandwidth to stay within limits.

/**
 * BandwidthThrottler enforces a maximum bytes-per-second limit
 * using a token bucket algorithm.
 */
export class BandwidthThrottler {
  private tokens: number;
  private readonly maxTokens: number;
  private readonly refillRate: number;
  private lastRefill: number;

  /**
   * @param maxBytesPerSecond Maximum outgoing bytes per second.
   * @param burstBytes Maximum burst allowance (bucket size).
   */
  constructor(maxBytesPerSecond: number, burstBytes: number) {
    this.tokens = burstBytes;
    this.maxTokens = burstBytes;
    this.refillRate = maxBytesPerSecond;
    this.lastRefill = Date.now();
  }

  /**
   * Try to send data of the given size.
   * Returns true if the data can be sent immediately, false if throttled.
   */
  trySend(size: number): boolean {
    this.refill();
    if (this.tokens >= size) {
      this.tokens -= size;
      return true;
    }
    return false;
  }

  /**
   * Get the estimated wait time in ms until the given amount of data can be sent.
   */
  getWaitTimeMs(size: number): number {
    this.refill();
    if (this.tokens >= size) return 0;
    const deficit = size - this.tokens;
    return Math.ceil((deficit / this.refillRate) * 1000);
  }

  /**
   * Get the current available bandwidth in bytes.
   */
  getAvailableBytes(): number {
    this.refill();
    return Math.floor(this.tokens);
  }

  /**
   * Get the effective throughput at this moment in bytes per second.
   */
  getEffectiveThroughput(): number {
    return Math.min(this.refillRate, this.tokens * 1000);
  }

  /**
   * Check if the throttle is currently active (i.e., some bandwidth used).
   */
  isActive(): boolean {
    this.refill();
    return this.tokens < this.maxTokens;
  }

  /**
   * Reset the throttler to full capacity.
   */
  reset(): void {
    this.tokens = this.maxTokens;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    this.lastRefill = now;
    this.tokens = Math.min(this.maxTokens, this.tokens + (elapsed * this.refillRate) / 1000);
  }

  /**
   * Adjust the throttle parameters dynamically.
   */
  setLimits(maxBytesPerSecond: number, burstBytes: number): void {
    this.refillRate = maxBytesPerSecond;
    this.maxTokens = burstBytes;
    this.tokens = Math.min(this.tokens, burstBytes);
  }
}
