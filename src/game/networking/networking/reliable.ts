// <SPEC-GAME-NETWORKING-R004>

import { GameMessage, MessageType } from './types.js';
import { serialize } from './serialize.js';

/** Options for reliable message sending. */
export interface ReliableConfig {
  /** Max retransmissions before giving up. */
  maxRetransmits: number;
  /** Timeout for acknowledgment in ms. */
  ackTimeoutMs: number;
}

/**
 * Reliable message sender — handles acknowledgment and retransmission.
 * Works with the send function provided by the caller (e.g. Connection).
 */
export class ReliableSender {
  private nextSeq = 0;
  private pending: Map<number, { msg: GameMessage; sentAt: number; retries: number }> = new Map();
  private config: ReliableConfig;
  private readonly sendFn: (data: Uint8Array) => void;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(config: ReliableConfig, sendFn: (data: Uint8Array) => void) {
    this.config = config;
    this.sendFn = sendFn;
  }

  /** Send a reliable message. Returns sequence number for tracking. */
  send(msg: Omit<GameMessage, 'type' | 'sequenceNumber' | 'priority'>): number {
    const seq = this.nextSeq++;
    const fullMsg: GameMessage = {
      type: MessageType.Reliable,
      sequenceNumber: seq,
      priority: 0,
      ...msg,
    };

    this.pending.set(seq, {
      msg: fullMsg,
      sentAt: performance.now(),
      retries: 0,
    });

    this.sendFrame(fullMsg);
    this.startTimer();

    return seq;
  }

  /** Acknowledge receipt of a sequence number. */
  ack(seq: number): void {
    this.pending.delete(seq);
  }

  /**
   * Receive a message from the peer. If it has a sequence number we
   * sent, store it for dedup ordering; also ack back.
   */
  onMessage(seq: number): void {
    // Ack back to the sender
    this.sendFrame({
      type: MessageType.Reliable,
      sequenceNumber: 0,
      senderId: 0,
      tick: 0,
      payload: new Uint8Array([0x01, seq & 0xff, (seq >> 8) & 0xff, (seq >> 16) & 0xff, (seq >> 24) & 0xff]),
      compressed: false,
      priority: 0,
    });
  }

  private sendFrame(msg: GameMessage): void {
    this.sendFn(serialize(msg));
  }

  private startTimer(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.checkTimeouts(), this.config.ackTimeoutMs);
  }

  private checkTimeouts(): void {
    const now = performance.now();
    for (const [seq, entry] of this.pending) {
      if (now - entry.sentAt >= this.config.ackTimeoutMs) {
        entry.retries++;
        if (entry.retries >= this.config.maxRetransmits) {
          this.pending.delete(seq);
          continue;
        }
        this.sendFrame(entry.msg);
        entry.sentAt = now;
      }
    }
  }

  /** Clean up and stop retransmission timer. */
  destroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.pending.clear();
  }
}
