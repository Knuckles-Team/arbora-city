// GAME-NETWORKING-CONNECTION-R004 — Reconnection attempt handler
// Attempt to reconnect after a disconnect.

import { ConnectionState } from '../types.js';

export interface ReconnectAttempt {
  attemptNumber: number;
  timestamp: number;
  succeeded: boolean;
  delayMs: number;
}

/**
 * ReconnectAttempter manages reconnection attempts after disconnection.
 * Handles retry logic with configurable parameters.
 */
export class ReconnectAttempter {
  private attempts: ReconnectAttempt[];
  private maxRetries: number;
  private initialDelayMs: number;
  private currentAttempt: number;
  private connecting: boolean;
  private onReconnect?: () => void;

  constructor(options: {
    maxRetries?: number;
    initialDelayMs?: number;
    onReconnect?: () => void;
  } = {}) {
    this.attempts = [];
    this.maxRetries = options.maxRetries ?? 10;
    this.initialDelayMs = options.initialDelayMs ?? 1000;
    this.currentAttempt = 0;
    this.connecting = false;
    this.onReconnect = options.onReconnect;
  }

  /**
   * Start a reconnection attempt.
   * Returns the delay in ms before the next attempt should be made.
   */
  attempt(): ReconnectAttempt {
    if (this.currentAttempt >= this.maxRetries) {
      return {
        attemptNumber: this.currentAttempt,
        timestamp: Date.now(),
        succeeded: false,
        delayMs: 0,
      };
    }

    this.currentAttempt++;
    this.connecting = true;

    const delayMs = this.getDelayForAttempt(this.currentAttempt);

    const result: ReconnectAttempt = {
      attemptNumber: this.currentAttempt,
      timestamp: Date.now(),
      succeeded: false,
      delayMs,
    };

    this.attempts.push(result);

    if (this.onReconnect) {
      this.onReconnect();
    }

    return result;
  }

  /**
   * Mark the current attempt as successful.
   */
  markSuccess(): void {
    this.connecting = false;
    this.currentAttempt = 0;
    this.attempts.push({
      attemptNumber: 0,
      timestamp: Date.now(),
      succeeded: true,
      delayMs: 0,
    });
  }

  /**
   * Mark the current attempt as failed.
   */
  markFailed(): void {
    if (this.attempts.length > 0) {
      this.attempts[this.attempts.length - 1].succeeded = false;
    }
    this.connecting = false;
  }

  /**
   * Cancel all pending reconnection attempts.
   */
  cancel(): void {
    this.attempts = [];
    this.currentAttempt = 0;
    this.connecting = false;
  }

  /**
   * Check if a reconnection is currently in progress.
   */
  isConnecting(): boolean {
    return this.connecting;
  }

  /**
   * Check if reconnection attempts are exhausted.
   */
  isExhausted(): boolean {
    return this.currentAttempt >= this.maxRetries;
  }

  /**
   * Get the current attempt number.
   */
  getAttemptCount(): number {
    return this.currentAttempt;
  }

  /**
   * Get the delay in ms for the next attempt.
   * Returns 0 if no more attempts are available.
   */
  getNextDelayMs(): number {
    if (this.isExhausted()) return 0;
    return this.getDelayForAttempt(this.currentAttempt + 1);
  }

  /**
   * Get all recorded attempts.
   */
  getAttempts(): ReconnectAttempt[] {
    return [...this.attempts];
  }

  /**
   * Reset the attempter (e.g., after a manual reconnect).
   */
  reset(): void {
    this.attempts = [];
    this.currentAttempt = 0;
    this.connecting = false;
  }

  /**
   * Set the maximum number of retries.
   */
  setMaxRetries(maxRetries: number): void {
    this.maxRetries = maxRetries;
  }

  /**
   * Calculate delay for a given attempt number.
   * Uses linear backoff with jitter.
   */
  private getDelayForAttempt(attempt: number): number {
    // Linear backoff: 1s, 2s, 3s, ... capped at 30s
    const baseDelay = this.initialDelayMs * attempt;
    const maxDelay = 30000;
    return Math.min(baseDelay, maxDelay);
  }
}
