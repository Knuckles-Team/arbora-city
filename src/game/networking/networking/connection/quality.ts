// GAME-NETWORKING-CONNECTION-R005 — Connection quality estimation
// Estimate connection quality.

import { ConnectionQuality, QualityRating } from '../types.js';

/**
 * ConnectionQualityEstimator estimates the quality of a network connection
 * based on latency, packet loss, jitter, and bandwidth measurements.
 */
export class ConnectionQualityEstimator {
  private recentLatencies: number[];
  private totalSent: number;
  private totalReceived: number;
  private totalDropped: number;
  private lastPingTime: number;
  private lastPongTime: number;
  private jitterSamples: number[];
  private bandwidthSamples: number[];

  constructor(sampleSize: number = 20) {
    this.recentLatencies = [];
    this.totalSent = 0;
    this.totalReceived = 0;
    this.totalDropped = 0;
    this.lastPingTime = 0;
    this.lastPongTime = 0;
    this.jitterSamples = [];
    this.bandwidthSamples = [];
  }

  /**
   * Record a ping timestamp.
   */
  recordPing(): void {
    this.lastPingTime = Date.now();
    this.totalSent++;
  }

  /**
   * Record a pong response and calculate RTT.
   */
  recordPong(): void {
    if (this.lastPingTime === 0) return;

    const rtt = Date.now() - this.lastPingTime;
    this.lastPongTime = Date.now();
    this.totalReceived++;

    this.recentLatencies.push(rtt);
    if (this.recentLatencies.length > 200) {
      this.recentLatencies.shift();
    }

    // Calculate jitter from consecutive RTT differences
    if (this.recentLatencies.length >= 2) {
      const prevRtt = this.recentLatencies[this.recentLatencies.length - 2];
      const jitter = Math.abs(rtt - prevRtt);
      this.jitterSamples.push(jitter);
      if (this.jitterSamples.length > 50) {
        this.jitterSamples.shift();
      }
    }
  }

  /**
   * Record a dropped packet.
   */
  recordDropped(): void {
    this.totalDropped++;
  }

  /**
   * Record a bandwidth measurement.
   */
  recordBandwidth(bps: number): void {
    this.bandwidthSamples.push(bps);
    if (this.bandwidthSamples.length > 50) {
      this.bandwidthSamples.shift();
    }
  }

  /**
   * Get an estimated connection quality.
   */
  estimate(): ConnectionQuality {
    const latencyMs = this.getAverageLatency();
    const packetLossRate = this.getTotalPacketLossRate();
    const jitterMs = this.getAverageJitter();
    const bandwidthBps = this.getAverageBandwidth();

    return {
      latencyMs: Math.round(latencyMs),
      packetLossRate: Math.min(1, packetLossRate),
      jitterMs: Math.round(jitterMs * 100) / 100,
      bandwidthBps: Math.round(bandwidthBps),
    };
  }

  /**
   * Get a quality rating.
   */
  getQualityRating(): QualityRating {
    const quality = this.estimate();
    const { latencyMs, packetLossRate, jitterMs } = quality;

    if (latencyMs < 30 && packetLossRate < 0.01 && jitterMs < 5) return QualityRating.Excellent;
    if (latencyMs < 80 && packetLossRate < 0.03 && jitterMs < 15) return QualityRating.Good;
    if (latencyMs < 150 && packetLossRate < 0.08 && jitterMs < 30) return QualityRating.Fair;
    return QualityRating.Poor;
  }

  /**
   * Get the average RTT in ms.
   */
  getAverageLatency(): number {
    if (this.recentLatencies.length === 0) return 0;
    const sum = this.recentLatencies.reduce((a, b) => a + b, 0);
    return sum / this.recentLatencies.length;
  }

  /**
   * Get the current packet loss rate.
   */
  getTotalPacketLossRate(): number {
    const total = this.totalSent;
    if (total === 0) return 0;
    return this.totalDropped / total;
  }

  /**
   * Get the average jitter in ms.
   */
  getAverageJitter(): number {
    if (this.jitterSamples.length === 0) return 0;
    const sum = this.jitterSamples.reduce((a, b) => a + b, 0);
    return sum / this.jitterSamples.length;
  }

  /**
   * Get the average bandwidth estimate.
   */
  getAverageBandwidth(): number {
    if (this.bandwidthSamples.length === 0) return 0;
    const sum = this.bandwidthSamples.reduce((a, b) => a + b, 0);
    return sum / this.bandwidthSamples.length;
  }

  /**
   * Get the number of latency samples collected.
   */
  getSampleCount(): number {
    return this.recentLatencies.length;
  }

  /**
   * Reset all measurements.
   */
  reset(): void {
    this.recentLatencies = [];
    this.totalSent = 0;
    this.totalReceived = 0;
    this.totalDropped = 0;
    this.lastPingTime = 0;
    this.lastPongTime = 0;
    this.jitterSamples = [];
    this.bandwidthSamples = [];
  }
}
