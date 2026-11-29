// GAME-NETWORKING-CONNECTION-R003 — Connection restored handler
// Handle a restored connection.

import { ConnectionState } from '../types.js';

export interface ConnectionRestoredEvent {
  uptimeMs: number;
  packetsLost: number;
  timestamp: number;
}

/**
 * ConnectionRestoredHandler handles the transition back to a connected state.
 * It records the restoration event and triggers callbacks.
 */
export class ConnectionRestoredHandler {
  private lastRestored: ConnectionRestoredEvent | null;
  private restoredListeners: Array<(event: ConnectionRestoredEvent) => void>;
  private packetsLostSinceLastRestore: number;
  private totalRestorations: number;

  constructor() {
    this.lastRestored = null;
    this.restoredListeners = [];
    this.packetsLostSinceLastRestore = 0;
    this.totalRestorations = 0;
  }

  /**
   * Handle a connection restoration.
   */
  handleRestored(uptimeMs: number, packetsLost: number): ConnectionRestoredEvent {
    const event: ConnectionRestoredEvent = {
      uptimeMs,
      packetsLost,
      timestamp: Date.now(),
    };

    this.lastRestored = event;
    this.totalRestorations++;
    this.packetsLostSinceLastRestore = 0;

    for (const listener of this.restoredListeners) {
      listener(event);
    }

    return event;
  }

  /**
   * Record a packet loss without full connection loss.
   */
  recordPacketLoss(count: number): void {
    this.packetsLostSinceLastRestore += count;
  }

  /**
   * Get the last restoration event.
   */
  getLastRestored(): ConnectionRestoredEvent | null {
    return this.lastRestored;
  }

  /**
   * Get the number of packets lost since last restoration.
   */
  getPacketsLostSinceLastRestore(): number {
    return this.packetsLostSinceLastRestore;
  }

  /**
   * Get total number of connection restorations.
   */
  getTotalRestorations(): number {
    return this.totalRestorations;
  }

  /**
   * Get the time since last restoration.
   */
  getTimeSinceRestoredMs(): number {
    if (!this.lastRestored) return 0;
    return Date.now() - this.lastRestored.timestamp;
  }

  /**
   * Register a restoration event listener.
   */
  onRestored(listener: (event: ConnectionRestoredEvent) => void): void {
    this.restoredListeners.push(listener);
  }

  /**
   * Remove a restoration event listener.
   */
  offRestored(listener: (event: ConnectionRestoredEvent) => void): void {
    this.restoredListeners = this.restoredListeners.filter(l => l !== listener);
  }

  /**
   * Reset the handler.
   */
  reset(): void {
    this.lastRestored = null;
    this.packetsLostSinceLastRestore = 0;
    this.totalRestorations = 0;
  }
}
