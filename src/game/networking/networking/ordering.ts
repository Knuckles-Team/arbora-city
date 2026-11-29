// <GAME-NETWORKING-R006>

import { type GameMessage, MessageType } from './types.js';

/**
 * Ordered message delivery — reassembles out-of-order messages
 * into sequence order before delivering to the application.
 */
export class MessageOrderer {
  /** Highest sequence number delivered so far. */
  private highestDelivered = 0;
  /** Buffer for out-of-order messages. */
  private buffer: Map<number, GameMessage> = new Map();
  private readonly onOrdered: (msg: GameMessage) => void;

  constructor(onOrdered: (msg: GameMessage) => void) {
    this.onOrdered = onOrdered;
  }

  /**
   * Process an incoming message. If it's the next expected sequence number,
   * deliver it and any following buffered messages. Otherwise buffer it.
   */
  process(msg: GameMessage): void {
    if (msg.type === MessageType.Reliable) return; // reliable handles ordering

    const seq = msg.sequenceNumber;

    // If we already delivered this, skip (dedup)
    if (seq <= this.highestDelivered) {
      return;
    }

    // Buffer it if it's not next in line
    if (seq !== this.highestDelivered + 1) {
      this.buffer.set(seq, msg);
      return;
    }

    // Deliver this one
    this.highestDelivered = seq;
    this.onOrdered(msg);

    // Deliver any buffered messages that now follow
    while (this.buffer.has(this.highestDelivered + 1)) {
      const next = this.buffer.get(this.highestDelivered + 1)!;
      this.highestDelivered++;
      this.buffer.delete(this.highestDelivered);
      this.onOrdered(next);
    }
  }

  /** Get current highest delivered sequence. */
  getHighestDelivered(): number {
    return this.highestDelivered;
  }

  /** Get the count of buffered messages. */
  getBufferSize(): number {
    return this.buffer.size;
  }
}
