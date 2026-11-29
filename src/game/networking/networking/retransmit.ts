// <GAME-NETWORKING-R008>

import { type GameMessage } from './types.js';
import { serialize } from './serialize.js';

/**
 * Retransmission engine — manages a queue of messages that need
 * retransmission when the previous send was lost.
 */
export interface RetransmitEntry {
  msg: GameMessage;
  sentAt: number;
  attempts: number;
}

export class Retransmitter {
  private pending: Map<number, RetransmitEntry> = new Map();
  private sendFn: (data: Uint8Array) => void;
  private readonly maxRetries: number;
  private readonly timeoutMs: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(sendFn: (data: Uint8Array) => void, maxRetries: number, timeoutMs: number) {
    this.sendFn = sendFn;
    this.maxRetries = maxRetries;
    this.timeoutMs = timeoutMs;
  }

  /** Queue a message for potential retransmission. */
  queue(msg: GameMessage): void {
    this.pending.set(msg.sequenceNumber, {
      msg,
      sentAt: performance.now(),
      attempts: 0,
    });
  }

  /** Acknowledge a message was received, removing from queue. */
  acknowledge(seq: number): void {
    this.pending.delete(seq);
  }

  /** Check for timed-out entries and retransmit. */
  checkTimeouts(): void {
    const now = performance.now();
    for (const [seq, entry] of this.pending) {
      if (now - entry.sentAt >= this.timeoutMs) {
        entry.attempts++;
        if (entry.attempts >= this.maxRetries) {
          this.pending.delete(seq);
          continue;
        }
        this.sendFn(serialize(entry.msg));
        entry.sentAt = now;
      }
    }
  }

  /** Start the periodic timeout checker. */
  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.checkTimeouts(), this.timeoutMs);
  }

  /** Stop the timer and clear the queue. */
  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.pending.clear();
  }
}
