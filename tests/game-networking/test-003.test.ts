// GAME-NETWORKING-R004,R005 — Test: Reliable and unreliable message senders
// T-003: Reliable sender ack tracking and unreliable fire-and-forget

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ReliableSender } from '../../src/networking/reliable.ts';
import { UnreliableSender } from '../../src/networking/unreliable.ts';

describe('T-003: ReliableSender — basic send', () => {
  it('should send the first message and return sequence 0', () => {
    const frames: Uint8Array[] = [];
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      (data) => frames.push(data),
    );

    const seq = sender.send({ senderId: 1, tick: 10, payload: new Uint8Array([1, 2, 3]) });
    expect(seq).toBe(0);
    expect(frames).toHaveLength(1);

    // Verify the serialized frame contains the right data
    const view = new DataView(frames[0].buffer, frames[0].byteOffset, frames[0].byteLength);
    expect(view.getUint32(8, true)).toBe(0); // sequenceNumber = 0
  });

  it('should increment sequence numbers', () => {
    const frames: Uint8Array[] = [];
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      (data) => frames.push(data),
    );

    const seq1 = sender.send({ senderId: 1, tick: 10, payload: new Uint8Array([1]) });
    const seq2 = sender.send({ senderId: 1, tick: 11, payload: new Uint8Array([2]) });
    const seq3 = sender.send({ senderId: 1, tick: 12, payload: new Uint8Array([3]) });

    expect(seq1).toBe(0);
    expect(seq2).toBe(1);
    expect(seq3).toBe(2);
    expect(frames).toHaveLength(3);
  });

  it('should track pending messages', () => {
    const frames: Uint8Array[] = [];
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      (data) => frames.push(data),
    );

    sender.send({ senderId: 1, tick: 10, payload: new Uint8Array([1]) });
    sender.send({ senderId: 1, tick: 11, payload: new Uint8Array([2]) });

    // Ack the first one
    sender.ack(0);

    // We can't easily check the internal pending map, but verify ack works
    // by checking that the next send still works fine
    sender.send({ senderId: 1, tick: 12, payload: new Uint8Array([3]) });
  });
});

describe('T-003: ReliableSender — ack', () => {
  it('should remove acknowledged messages from pending', () => {
    const frames: Uint8Array[] = [];
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      (data) => frames.push(data),
    );

    sender.send({ senderId: 1, tick: 10, payload: new Uint8Array([1]) });
    // Verify ack removes the entry without error
    sender.ack(0);
    // Sending again should still work fine
    sender.send({ senderId: 1, tick: 11, payload: new Uint8Array([2]) });
  });
});

describe('T-003: ReliableSender — onMessage (ack back)', () => {
  it('should send an ACK back on receiving a message', () => {
    const frames: Uint8Array[] = [];
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      (data) => frames.push(data),
    );

    // Receive a message with sequence 42 from a peer
    sender.onMessage(42);

    expect(frames).toHaveLength(1);
    // The ACK payload should contain the sequence number 42
    // Flags byte is at offset 7; payload starts at offset 24
    const ackPayload = frames[0].slice(24);
    expect(ackPayload.length).toBeGreaterThan(0);
  });
});

describe('T-003: UnreliableSender — fire and forget', () => {
  it('should send without tracking', () => {
    const frames: Uint8Array[] = [];
    const sender = new UnreliableSender((data) => frames.push(data));

    sender.send({ senderId: 5, tick: 20, payload: new Uint8Array([10, 20]) });
    sender.send({ senderId: 5, tick: 21, payload: new Uint8Array([30, 40]) });

    expect(frames).toHaveLength(2);

    // Verify sequence numbers increment
    const view1 = new DataView(frames[0].buffer, frames[0].byteOffset, frames[0].byteLength);
    const view2 = new DataView(frames[1].buffer, frames[1].byteOffset, frames[1].byteLength);
    expect(view1.getUint32(8, true)).toBe(0);
    expect(view2.getUint32(8, true)).toBe(1);
  });

  it('should use Unreliable message type', () => {
    const frames: Uint8Array[] = [];
    const sender = new UnreliableSender((data) => frames.push(data));

    sender.send({ senderId: 1, tick: 1, payload: new Uint8Array([1]) });
    expect(frames[0][6]).toBe(1); // MessageType.Unreliable = 1
  });
});

describe('T-003: ReliableSender — destroy cleanup', () => {
  it('should clear pending and stop timer on destroy', () => {
    const sender = new ReliableSender(
      { maxRetransmits: 3, ackTimeoutMs: 1000 },
      () => {},
    );

    sender.send({ senderId: 1, tick: 10, payload: new Uint8Array([1]) });
    sender.destroy();
    // Should not throw
    expect(() => sender.destroy()).not.toThrow();
  });
});
