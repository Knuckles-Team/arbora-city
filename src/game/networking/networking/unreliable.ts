// <GAME-NETWORKING-R005>

import { type GameMessage } from './types.js';
import { serialize } from './serialize.js';

/**
 * Unreliable message sender — fire-and-forget with no ACK.
 * Used for low-latency data like position updates.
 */
export class UnreliableSender {
  private nextSeq = 0;
  private readonly sendFn: (data: Uint8Array) => void;

  constructor(sendFn: (data: Uint8Array) => void) {
    this.sendFn = sendFn;
  }

  /** Send an unreliable message immediately (no acknowledgment). */
  send(msg: Omit<GameMessage, 'type' | 'sequenceNumber' | 'priority'>): void {
    const seq = this.nextSeq++;
    const fullMsg: GameMessage = {
      type: MessageType.Unreliable,
      sequenceNumber: seq,
      priority: 4,
      ...msg,
    };
    this.sendFn(serialize(fullMsg));
  }
}

import { MessageType } from './types.js';
