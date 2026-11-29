// GAME-NETWORKING-BANDWIDTH-R008 — Bandwidth monitoring
// Monitor bandwidth usage and adapt message frequency.

/**
 * BandwidthMonitor tracks bandwidth usage over time and provides
 * metrics and adaptation recommendations.
 */
export interface BandwidthSample {
  bytesSent: number;
  bytesReceived: number;
  timestamp: number;
}

/**
 * BandwidthUsageReport aggregates bandwidth metrics over a period.
 */
export interface BandwidthUsageReport {
  periodMs: number;
  bytesSent: number;
  bytesReceived: number;
  totalBytes: number;
  avgBytesPerSecond: number;
  peakBytesPerSecond: number;
  messageCount: number;
  compressionSavings: number;
}

/**
 * BandwidthMonitor collects bandwidth usage samples and computes
 * aggregate metrics. It can recommend message frequency adjustments
 * based on current usage.
 */
export class BandwidthMonitor {
  private samples: Map<number, BandwidthSample>;
  private totalBytesSent: number;
  private totalBytesReceived: number;
  private totalMessages: number;
  private totalCompressionSavings: number;
  private peakBps: number;
  private peakTime: number;
  private readonly sampleWindowMs: number;

  constructor(sampleWindowMs: number = 5000) {
    this.samples = new Map();
    this.totalBytesSent = 0;
    this.totalBytesReceived = 0;
    this.totalMessages = 0;
    this.totalCompressionSavings = 0;
    this.peakBps = 0;
    this.peakTime = 0;
    this.sampleWindowMs = sampleWindowMs;
  }

  /**
   * Record a sample of sent/received bytes.
   */
  recordSample(bytesSent: number, bytesReceived: number): void {
    const timestamp = Date.now();

    // Clean old samples outside the window
    this.cleanOldSamples(timestamp);

    this.samples.set(timestamp, {
      bytesSent,
      bytesReceived,
      timestamp,
    });

    this.totalBytesSent += bytesSent;
    this.totalBytesReceived += bytesReceived;
  }

  /**
   * Record a message that was sent.
   */
  recordMessage(bytesSent: number, originalSize?: number): void {
    this.recordSample(bytesSent, 0);
    this.totalMessages++;
    if (originalSize && originalSize > bytesSent) {
      this.totalCompressionSavings += originalSize - bytesSent;
    }
  }

  /**
   * Get a usage report for the current window.
   */
  getReport(): BandwidthUsageReport {
    const now = Date.now();
    this.cleanOldSamples(now);

    const entries = Array.from(this.samples.values());
    if (entries.length === 0) {
      return {
        periodMs: 0,
        bytesSent: 0,
        bytesReceived: 0,
        totalBytes: 0,
        avgBytesPerSecond: 0,
        peakBytesPerSecond: 0,
        messageCount: this.totalMessages,
        compressionSavings: this.totalCompressionSavings,
      };
    }

    const windowStart = entries[0].timestamp;
    const windowEnd = entries[entries.length - 1].timestamp;
    const periodMs = windowEnd - windowStart || 1;

    let peakBps = 0;
    let peakBpsTime = windowStart;

    for (const sample of entries) {
      const rate = (sample.bytesSent + sample.bytesReceived) * (1000 / Math.max(1, periodMs / entries.length));
      if (rate > peakBps) {
        peakBps = rate;
        peakBpsTime = sample.timestamp;
      }
    }

    this.peakBps = peakBps;
    this.peakTime = peakBpsTime;

    return {
      periodMs,
      bytesSent: entries.reduce((sum, s) => sum + s.bytesSent, 0),
      bytesReceived: entries.reduce((sum, s) => sum + s.bytesReceived, 0),
      totalBytes: entries.reduce((sum, s) => sum + s.bytesSent + s.bytesReceived, 0),
      avgBytesPerSecond: entries.reduce((sum, s) => sum + s.bytesSent + s.bytesReceived, 0) * (1000 / periodMs),
      peakBytesPerSecond: peakBps,
      messageCount: this.totalMessages,
      compressionSavings: this.totalCompressionSavings,
    };
  }

  /**
   * Get a recommendation for message frequency adjustment.
   * Returns -1 (reduce), 0 (keep), or 1 (increase).
   */
  getFrequencyRecommendation(maxBps: number): number {
    const report = this.getReport();
    const currentRate = report.avgBytesPerSecond;
    const margin = maxBps * 0.8; // 80% threshold

    if (currentRate > maxBps * 1.1) return -1; // Exceeded, reduce
    if (currentRate > margin) return 0; // Near limit, keep
    return 1; // Below threshold, can increase
  }

  /**
   * Get current bandwidth utilization as a ratio (0-1).
   */
  getUtilization(maxBps: number): number {
    const report = this.getReport();
    if (maxBps <= 0) return 0;
    return Math.min(1, report.avgBytesPerSecond / maxBps);
  }

  /**
   * Reset all counters.
   */
  reset(): void {
    this.samples.clear();
    this.totalBytesSent = 0;
    this.totalBytesReceived = 0;
    this.totalMessages = 0;
    this.totalCompressionSavings = 0;
    this.peakBps = 0;
    this.peakTime = 0;
  }

  /**
   * Get the current peak bytes per second.
   */
  getPeakBps(): number {
    return this.peakBps;
  }

  /**
   * Get the timestamp at which the current peak was observed.
   */
  getPeakTime(): number {
    return this.peakTime;
  }

  private cleanOldSamples(now: number): void {
    const cutoff = now - this.sampleWindowMs;
    for (const [ts] of this.samples) {
      if (ts < cutoff) {
        this.samples.delete(ts);
      }
    }
  }
}
