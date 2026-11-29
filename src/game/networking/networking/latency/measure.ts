// <SPEC-GAME-NETWORKING-LATENCY-R007>

/**
 * Latency measurer — continuously measures round-trip latency
 * by sending ping/pong messages and calculating RTT.
 */
export interface LatencySample {
  /** Latency in milliseconds. */
  latencyMs: number;
  /** Timestamp when the sample was taken. */
  timestamp: number;
}

export class LatencyMeasurer {
  private samples: LatencySample[] = [];
  private maxSamples = 64;
  private pingSentAt: number = 0;
  private onLatencyUpdate: (latency: LatencySample) => void;

  constructor(onLatencyUpdate: (latency: LatencySample) => void) {
    this.onLatencyUpdate = onLatencyUpdate;
  }

  /** Send a ping. Records the timestamp for RTT calculation. */
  sendPing(): void {
    this.pingSentAt = performance.now();
  }

  /**
   * Process a pong response.
   * Calculates RTT and stores the sample.
   */
  receivePong(): LatencySample | null {
    if (this.pingSentAt === 0) return null;

    const rtt = performance.now() - this.pingSentAt;
    const sample: LatencySample = {
      latencyMs: rtt,
      timestamp: performance.now(),
    };

    this.addSample(sample);
    this.onLatencyUpdate(sample);

    this.pingSentAt = 0;
    return sample;
  }

  private addSample(sample: LatencySample): void {
    this.samples.push(sample);
    if (this.samples.length > this.maxSamples) {
      this.samples.shift();
    }
  }

  /** Get the average latency across all samples. */
  getAverageLatency(): number {
    if (this.samples.length === 0) return 0;
    const sum = this.samples.reduce((acc, s) => acc + s.latencyMs, 0);
    return sum / this.samples.length;
  }

  /** Get the latest latency sample. */
  getLatestLatency(): number {
    if (this.samples.length === 0) return 0;
    return this.samples[this.samples.length - 1].latencyMs;
  }

  /** Get the minimum latency across all samples. */
  getMinLatency(): number {
    if (this.samples.length === 0) return 0;
    return Math.min(...this.samples.map((s) => s.latencyMs));
  }

  /** Get the maximum latency across all samples. */
  getMaxLatency(): number {
    if (this.samples.length === 0) return 0;
    return Math.max(...this.samples.map((s) => s.latencyMs));
  }

  /** Reset all samples. */
  reset(): void {
    this.samples = [];
  }
}
