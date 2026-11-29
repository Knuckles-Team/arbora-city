// <SPEC-GAME-NETWORKING-R002>
// <SPEC-GAME-NETWORKING-BANDWIDTH-R001>

import { GameMessage, MessageType } from './types.js';

/** Magic bytes at the start of every serialized message frame. */
const FRAME_MAGIC = 0x474e4547; // "GNEN" little-endian: GAME

/**
 * Serialize a GameMessage into a compact binary frame.
 *
 * Frame layout:
 *   [4 bytes magic] [2 bytes version] [1 byte type] [1 byte flags]
 *   [4 bytes sequenceNumber] [4 bytes senderId] [4 bytes tick]
 *   [4 bytes payloadLength] [payload bytes]
 */
export function serialize(msg: GameMessage): Uint8Array {
  const headerSize = 4 + 2 + 1 + 1 + 4 + 4 + 4 + 4; // 28 bytes
  const buf = new Uint8Array(headerSize + msg.payload.length);
  const view = new DataView(buf.buffer);

  let offset = 0;

  // Magic
  view.setUint32(offset, FRAME_MAGIC, true);
  offset += 4;

  // Version (always 1)
  view.setUint16(offset, 1, true);
  offset += 2;

  // Message type
  view.setUint8(offset, msg.type);
  offset += 1;

  // Flags: bit 0 = compressed, bit 1 = reliable
  let flags = 0;
  if (msg.compressed) flags |= 0x01;
  if (msg.type === MessageType.Reliable) flags |= 0x02;
  view.setUint8(offset, flags);
  offset += 1;

  // Sequence number
  view.setUint32(offset, msg.sequenceNumber, true);
  offset += 4;

  // Sender ID
  view.setUint32(offset, msg.senderId, true);
  offset += 4;

  // Tick
  view.setUint32(offset, msg.tick, true);
  offset += 4;

  // Payload length
  view.setUint32(offset, msg.payload.length, true);
  offset += 4;

  // Payload
  buf.set(msg.payload, offset);

  return buf;
}
