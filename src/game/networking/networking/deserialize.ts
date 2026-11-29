// <SPEC-GAME-NETWORKING-R003>
// <SPEC-GAME-NETWORKING-BANDWIDTH-R003>

import { GameMessage, MessageType } from './types.js';

const FRAME_MAGIC = 0x474e4547;

export class DeserializeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DeserializeError';
  }
}

/**
 * Deserialize a binary frame back into a GameMessage.
 *
 * @throws DeserializeError if the frame is malformed.
 */
export function deserialize(data: ArrayBuffer): GameMessage {
  if (data.byteLength < 28) {
    throw new DeserializeError('Frame too small: minimum 28 bytes');
  }

  const view = new DataView(data);
  let offset = 0;

  // Magic
  const magic = view.getUint32(offset, true);
  offset += 4;
  if (magic !== FRAME_MAGIC) {
    throw new DeserializeError(`Invalid magic: 0x${magic.toString(16)}`);
  }

  // Version
  const version = view.getUint16(offset, true);
  offset += 2;
  if (version !== 1) {
    throw new DeserializeError(`Unsupported version: ${version}`);
  }

  // Message type
  const type = view.getUint8(offset) as MessageType;
  offset += 1;

  // Flags
  const flags = view.getUint8(offset);
  offset += 1;

  const compressed = (flags & 0x01) !== 0;
  const reliable = (flags & 0x02) !== 0;

  // Sequence number
  const sequenceNumber = view.getUint32(offset, true);
  offset += 4;

  // Sender ID
  const senderId = view.getUint32(offset, true);
  offset += 4;

  // Tick
  const tick = view.getUint32(offset, true);
  offset += 4;

  // Payload length
  const payloadLength = view.getUint32(offset, true);
  offset += 4;

  if (data.byteLength < offset + payloadLength) {
    throw new DeserializeError(`Payload truncated: expected ${payloadLength}, got ${data.byteLength - offset}`);
  }

  const payload = new Uint8Array(data, offset, payloadLength);
  offset += payloadLength;

  // Determine priority from message type
  let priority: number;
  switch (type) {
    case MessageType.Connection:
    case MessageType.Heartbeat:
      priority = 0;
      break;
    case MessageType.Reliable:
    case MessageType.StateUpdate:
      priority = 1;
      break;
    case MessageType.ClientAction:
    case MessageType.Event:
      priority = 2;
      break;
    default:
      priority = 4;
  }

  return {
    type,
    sequenceNumber,
    senderId,
    tick,
    payload,
    compressed,
    priority,
  };
}
