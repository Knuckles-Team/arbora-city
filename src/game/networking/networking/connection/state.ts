// GAME-NETWORKING-CONNECTION-R001 — Connection state tracking
// Track the connection state.

import { ConnectionState, type ConnectionQuality, QualityRating } from '../types.js';

/**
 * ConnectionStateTracker tracks the state of a network connection
 * and provides state change notifications.
 */
export class ConnectionStateTracker {
  private state: ConnectionState;
  private quality: ConnectionQuality;
  private stateListeners: Array<(state: ConnectionState) => void>;
  private qualityListeners: Array<(quality: ConnectionQuality) => void>;
  private lastStateChange: number;
  private connectionStart: number;

  constructor() {
    this.state = ConnectionState.Disconnected;
    this.quality = {
      latencyMs: 0,
      packetLossRate: 0,
      jitterMs: 0,
      bandwidthBps: 0,
    };
    this.stateListeners = [];
    this.qualityListeners = [];
    this.lastStateChange = Date.now();
    this.connectionStart = 0;
  }

  getState(): ConnectionState {
    return this.state;
  }

  getQuality(): ConnectionQuality {
    return this.quality;
  }

  isConnected(): boolean {
    return this.state === ConnectionState.Connected;
  }

  isConnecting(): boolean {
    return this.state === ConnectionState.Connecting;
  }

  /**
   * Transition to a new state.
   * Notifies all state listeners.
   */
  transitionTo(newState: ConnectionState): void {
    if (this.state === newState) return;

    this.state = newState;
    this.lastStateChange = Date.now();

    if (newState === ConnectionState.Connected) {
      this.connectionStart = Date.now();
    }

    for (const listener of this.stateListeners) {
      listener(newState);
    }
  }

  /**
   * Update connection quality metrics.
   */
  updateQuality(quality: Partial<ConnectionQuality>): void {
    this.quality = { ...this.quality, ...quality };

    for (const listener of this.qualityListeners) {
      listener(this.quality);
    }
  }

  /**
   * Get the quality rating based on metrics.
   */
  getQualityRating(): QualityRating {
    const { latencyMs, packetLossRate, jitterMs } = this.quality;

    if (latencyMs < 30 && packetLossRate < 0.01 && jitterMs < 5) return QualityRating.Excellent;
    if (latencyMs < 80 && packetLossRate < 0.03 && jitterMs < 15) return QualityRating.Good;
    if (latencyMs < 150 && packetLossRate < 0.08 && jitterMs < 30) return QualityRating.Fair;
    return QualityRating.Poor;
  }

  /**
   * Get connection uptime in ms.
   */
  getUptimeMs(): number {
    if (this.state !== ConnectionState.Connected) return 0;
    return Date.now() - this.connectionStart;
  }

  /**
   * Get the time since last state change.
   */
  getTimeInCurrentStateMs(): number {
    return Date.now() - this.lastStateChange;
  }

  /**
   * Register a state change listener.
   */
  onStateChange(listener: (state: ConnectionState) => void): void {
    this.stateListeners.push(listener);
  }

  /**
   * Register a quality change listener.
   */
  onQualityChange(listener: (quality: ConnectionQuality) => void): void {
    this.qualityListeners.push(listener);
  }

  /**
   * Remove a state change listener.
   */
  offStateChange(listener: (state: ConnectionState) => void): void {
    this.stateListeners = this.stateListeners.filter(l => l !== listener);
  }

  /**
   * Remove a quality change listener.
   */
  offQualityChange(listener: (quality: ConnectionQuality) => void): void {
    this.qualityListeners = this.qualityListeners.filter(l => l !== listener);
  }

  /**
   * Reset the tracker.
   */
  reset(): void {
    this.state = ConnectionState.Disconnected;
    this.quality = { latencyMs: 0, packetLossRate: 0, jitterMs: 0, bandwidthBps: 0 };
    this.connectionStart = 0;
    this.lastStateChange = Date.now();
  }
}
