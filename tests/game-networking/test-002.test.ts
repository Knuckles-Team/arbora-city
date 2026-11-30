// GAME-NETWORKING-R006,R007 — Test: Message ordering and packet loss detection
// T-002: Out-of-order message delivery and gap detection

import { describe, it, expect, vi } from 'vitest';
import { MessageOrderer } from '../../src/networking/ordering.ts';
import { PacketLossDetector } from '../../src/networking/loss.ts';
import { GameMessage, MessageType } from '../../src/networking/types.ts';

function makeMessage(seq: number): GameMessage {
  return {
    type: MessageType.Unreliable,
    sequenceNumber: seq,
    senderId: 1,
    tick: 10,
    payload: new Uint8Array(),
    compressed: false,
    priority: 4,
  };
}

describe('T-002: MessageOrderer — in-order delivery', () => {
  it('should deliver messages in order', () => {
    const delivered: number[] = [];
    const orderer = new MessageOrderer((msg) => {
      delivered.push(msg.sequenceNumber);
    });

    orderer.process(makeMessage(1));
    orderer.process(makeMessage(2));
    orderer.process(makeMessage(3));

    expect(delivered).toEqual([1, 2, 3]);
    expect(orderer.getHighestDelivered()).toBe(3);
    expect(orderer.getBufferSize()).toBe(0);
  });
});

describe('T-002: MessageOrderer — out-of-order delivery', () => {
  it('should buffer out-of-order messages and deliver them correctly', () => {
    const delivered: number[] = [];
    const orderer = new MessageOrderer((msg) => {
      delivered.push(msg.sequenceNumber);
    });

    // Arrive out of order: 2, 3, then 1
    orderer.process(makeMessage(2));
    orderer.process(makeMessage(3));
    expect(delivered).toEqual([]);
    expect(orderer.getBufferSize()).toBe(2);
    expect(orderer.getHighestDelivered()).toBe(0);

    // Now 1 arrives — should deliver 1, 2, 3
    orderer.process(makeMessage(1));
    expect(delivered).toEqual([1, 2, 3]);
    expect(orderer.getBufferSize()).toBe(0);
  });

  it('should deduplicate delivered messages', () => {
    const delivered: number[] = [];
    const orderer = new MessageOrderer((msg) => {
      delivered.push(msg.sequenceNumber);
    });

    orderer.process(makeMessage(1));
    orderer.process(makeMessage(1)); // duplicate
    orderer.process(makeMessage(2));

    expect(delivered).toEqual([1, 2]);
    expect(orderer.getBufferSize()).toBe(0);
  });

  it('should skip reliable messages', () => {
    const delivered: number[] = [];
    const orderer = new MessageOrderer((msg) => {
      delivered.push(msg.sequenceNumber);
    });

    const reliableMsg: GameMessage = {
      ...makeMessage(5),
      type: MessageType.Reliable,
    };
    orderer.process(reliableMsg);
    expect(delivered).toEqual([]);
    expect(orderer.getBufferSize()).toBe(0);
  });
});

describe('T-002: PacketLossDetector — sequential', () => {
  it('should not detect loss for sequential messages', () => {
    const detector = new PacketLossDetector();

    for (let i = 1; i <= 10; i++) {
      expect(detector.process(i)).toBe(false);
    }

    expect(detector.getLossCount()).toBe(0);
    expect(detector.getTotalCount()).toBe(10);
    expect(detector.getLossRate()).toBe(0);
  });

  it('should detect a single gap', () => {
    const detector = new PacketLossDetector();

    detector.process(1);
    detector.process(2);
    expect(detector.process(5)).toBe(true); // gap from 3,4
    detector.process(6);

    expect(detector.getLossCount()).toBe(1);
    expect(detector.getTotalCount()).toBe(4);
  });
});

describe('T-002: PacketLossDetector — multiple losses', () => {
  it('should detect multiple loss events', () => {
    const detector = new PacketLossDetector();

    detector.process(1);
    detector.process(5);  // lost 2,3,4
    detector.process(10); // lost 6,7,8,9

    expect(detector.getLossCount()).toBe(2);
    expect(detector.getTotalCount()).toBe(3);
    // Loss rate = 2/3
    expect(detector.getLossRate()).toBeCloseTo(2 / 3);
  });

  it('should return 0 loss rate when nothing processed', () => {
    const detector = new PacketLossDetector();
    expect(detector.getLossRate()).toBe(0);
  });
});

describe('T-002: PacketLossDetector — reset', () => {
  it('should clear all counters after reset', () => {
    const detector = new PacketLossDetector();

    detector.process(1);
    detector.process(5);
    detector.reset();

    expect(detector.getLossCount()).toBe(0);
    expect(detector.getTotalCount()).toBe(0);
    expect(detector.getLossRate()).toBe(0);
  });
});
