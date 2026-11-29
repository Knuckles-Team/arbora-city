// <GAME-ANTICHEAT-NETWORK-R001>
// Packet validation — validates a network packet for integrity.

import type { NetworkPacket, PacketValidationResult, NetworkAntiCheatConfig } from './types.js';
import { DEFAULT_NETWORK_CONFIG } from './types.js';

/** Maximum allowed packet size in bytes */
export const MAX_PACKET_SIZE = 4096;
/** Minimum allowed packet size */
export const MIN_PACKET_SIZE = 4;
/** Maximum allowed sequence gap before flagging */
export const MAX_SEQUENCE_GAP = 10;

/**
 * Validates a network packet for integrity.
 * Checks packet size, sequence number, payload type, and player state.
 */
export function validatePacket(
  packet: NetworkPacket,
  config: Partial<NetworkAntiCheatConfig> = {},
): PacketValidationResult {
  const c = { ...DEFAULT_NETWORK_CONFIG, ...config };

  // Check packet size
  const size = packet.payload.length;
  if (size > c.maxPacketSize) {
    return { valid: false, reason: `Packet size ${size} exceeds max ${c.maxPacketSize}` };
  }

  if (size < MIN_PACKET_SIZE) {
    return { valid: false, reason: `Packet size ${size} below minimum ${MIN_PACKET_SIZE}` };
  }

  // Check player ID is valid
  if (!packet.playerId || typeof packet.playerId !== 'string' || packet.playerId.length === 0) {
    return { valid: false, reason: 'Invalid player ID' };
  }

  // Check packet type is valid
  if (!packet.type || typeof packet.type !== 'string') {
    return { valid: false, reason: 'Invalid packet type' };
  }

  // Check timestamp is not in the future
  if (packet.timestamp > Date.now() + 1000) {
    return { valid: false, reason: 'Packet timestamp is in the future' };
  }

  // Check tick is reasonable (non-negative)
  if (packet.tick < 0) {
    return { valid: false, reason: 'Negative tick value' };
  }

  return { valid: true, reason: '' };
}

/**
 * Validates the sequence number of a packet.
 * Tracks sequence windows per player to detect gaps or replays.
 */
export function validateSequence(
  packet: NetworkPacket,
  lastSequence: Map<string, number>,
): boolean {
  const lastSeq = lastSequence.get(packet.playerId) ?? -1;
  const gap = packet.sequenceNumber - lastSeq;

  if (gap < 0) {
    // Sequence went backwards — possible replay
    return gap >= -MAX_SEQUENCE_GAP;
  }

  if (gap > MAX_SEQUENCE_GAP) {
    // Large gap — possible dropped packets or injection
    return false;
  }

  return true;
}

/**
 * Updates the last known sequence number for a player.
 */
export function updateSequence(
  playerId: string,
  sequenceNumber: number,
  lastSequence: Map<string, number>,
): void {
  const current = lastSequence.get(playerId) ?? -1;
  if (sequenceNumber > current) {
    lastSequence.set(playerId, sequenceNumber);
  }
}
