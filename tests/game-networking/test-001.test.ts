// GAME-NETWORKING-R002,R003 — Test: Serialize and deserialize game messages
// T-001: Binary frame serialization and deserialization round-trip

import { describe, it, expect } from 'vitest';
import { serialize } from '../../src/networking/serialize.ts';
import { deserialize, DeserializeError } from '../../src/networking/deserialize.ts';
import { GameMessage, MessageType } from '../../src/networking/types.ts';

function makeMessage(overrides: Partial<GameMessage> = {}): GameMessage {
  return {
    type: MessageType.StateUpdate,
    sequenceNumber: 42,
    senderId: 7,
    tick: 100,
    payload: new Uint8Array([0x01, 0x02, 0x03, 0x04]),
    compressed: false,
    priority: 1,
    ...overrides,
  };
}

describe('T-001: serialize', () => {
  it('should produce a frame with correct magic bytes', () => {
    const msg = makeMessage();
    const frame = serialize(msg);

    // MAGIC = 0x474e4547 (little-endian)
    // Read first 4 bytes as uint32 LE
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
    const magic = view.getUint32(0, true);
    expect(magic).toBe(0x474e4547);
  });

  it('should include version 1', () => {
    const msg = makeMessage();
    const frame = serialize(msg);
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
    const version = view.getUint16(4, true);
    expect(version).toBe(1);
  });

  it('should set compressed flag when msg.compressed is true', () => {
    const msg = makeMessage({ compressed: true });
    const frame = serialize(msg);
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
    // Layout: magic(4) + version(2) + type(1) + flags(1) = offset 8
    // flags are at offset 7 (after magic:0, version:4, type:6)
    const flags = view.getUint8(7);
    expect(flags & 0x01).toBe(0x01);
  });

  it('should set reliable flag for Reliable message type', () => {
    const msg = makeMessage({ type: MessageType.Reliable });
    const frame = serialize(msg);
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
    const flags = view.getUint8(7);
    expect(flags & 0x02).toBe(0x02);
  });

  it('should not set reliable flag for non-Reliable types', () => {
    const msg = makeMessage({ type: MessageType.Unreliable });
    const frame = serialize(msg);
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
    const flags = view.getUint8(7);
    expect(flags & 0x02).toBe(0);
  });

  it('should write sequence number, sender, tick, and payload length', () => {
    const msg = makeMessage();
    const frame = serialize(msg);
    const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);

    // sequenceNumber at offset 8, senderId at 12, tick at 16, payloadLength at 20
    expect(view.getUint32(8, true)).toBe(42);   // sequenceNumber
    expect(view.getUint32(12, true)).toBe(7);    // senderId
    expect(view.getUint32(16, true)).toBe(100);  // tick
    expect(view.getUint32(20, true)).toBe(4);    // payload length
  });
});

describe('T-001: deserialize', () => {
  it('should throw DeserializeError for frame too small', () => {
    expect(() => deserialize(new Uint8Array(20).buffer)).toThrow(DeserializeError);
    expect(() => deserialize(new Uint8Array(20).buffer)).toThrow('Frame too small');
  });

  it('should throw DeserializeError for invalid magic', () => {
    const frame = new Uint8Array(28);
    frame[0] = 0xFF;
    frame[1] = 0xFF;
    frame[2] = 0xFF;
    frame[3] = 0xFF;
    expect(() => deserialize(frame.buffer)).toThrow(DeserializeError);
  });

  it('should throw DeserializeError for unsupported version', () => {
    const frame = new Uint8Array(28);
    // Magic (little-endian GAME)
    frame[0] = 0x47; frame[1] = 0x45; frame[2] = 0x4e; frame[3] = 0x47;
    // Version 2
    frame[4] = 0x02; frame[5] = 0x00;
    expect(() => deserialize(frame.buffer)).toThrow('Unsupported version');
  });

  it('should round-trip a message', () => {
    const msg = makeMessage();
    const frame = serialize(msg);
    const restored = deserialize(frame.buffer as ArrayBuffer);

    expect(restored.type).toBe(MessageType.StateUpdate);
    expect(restored.sequenceNumber).toBe(42);
    expect(restored.senderId).toBe(7);
    expect(restored.tick).toBe(100);
    expect(Array.from(restored.payload)).toEqual([0x01, 0x02, 0x03, 0x04]);
    expect(restored.compressed).toBe(false);
  });

  it('should derive priority from message type', () => {
    // Connection/Heartbeat → priority 0
    let msg = makeMessage({ type: MessageType.Connection });
    let restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(0);

    msg = makeMessage({ type: MessageType.Heartbeat });
    restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(0);

    // Reliable/StateUpdate → priority 1
    msg = makeMessage({ type: MessageType.Reliable });
    restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(1);

    msg = makeMessage({ type: MessageType.StateUpdate });
    restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(1);

    // ClientAction/Event → priority 2
    msg = makeMessage({ type: MessageType.ClientAction });
    restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(2);

    // Voice/Signaling (default) → priority 4
    msg = makeMessage({ type: MessageType.Voice });
    restored = deserialize(serialize(msg).buffer as ArrayBuffer);
    expect(restored.priority).toBe(4);
  });
});

describe('T-001: deserialize — payload truncation', () => {
  it('should throw when payload extends beyond frame', () => {
    const frame = new Uint8Array(32);
    // Magic
    frame[0] = 0x47; frame[1] = 0x45; frame[2] = 0x4e; frame[3] = 0x47;
    // Version 1
    frame[4] = 0x01; frame[5] = 0x00;
    // Type, flags
    frame[6] = 0x02; frame[7] = 0x00;
    // sequenceNumber = 0
    frame[8] = 0; frame[9] = 0; frame[10] = 0; frame[11] = 0;
    // senderId = 0
    frame[12] = 0; frame[13] = 0; frame[14] = 0; frame[15] = 0;
    // tick = 0
    frame[16] = 0; frame[17] = 0; frame[18] = 0; frame[19] = 0;
    // payloadLength = 20 (but actual data only 4 bytes remain)
    frame[20] = 20; frame[21] = 0; frame[22] = 0; frame[23] = 0;
    // 4 bytes of payload
    frame[24] = 0x01; frame[25] = 0x02; frame[26] = 0x03; frame[27] = 0x04;

    expect(() => deserialize(frame.buffer as ArrayBuffer)).toThrow(DeserializeError);
    expect(() => deserialize(frame.buffer as ArrayBuffer)).toThrow('Payload truncated');
  });
});
