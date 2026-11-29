// <GAME-ANTICHEAT-NETWORK-R004>
// Traffic logging — logs network traffic for analysis.

import type { TrafficLogEntry, NetworkPacket } from './types.js';
import { DEFAULT_NETWORK_CONFIG } from './types.js';

/** Maximum number of traffic log entries to retain per player */
export const MAX_LOG_ENTRIES = 500;

export interface TrafficLogger {
  entries: TrafficLogEntry[];
  playerId: string;
}

/**
 * Creates a new traffic logger for a player.
 */
export function createTrafficLogger(playerId: string): TrafficLogger {
  return { entries: [], playerId };
}

/**
 * Logs a network packet for traffic analysis.
 * Returns the logger with the new entry appended.
 */
export function logTraffic(
  logger: TrafficLogger,
  packet: NetworkPacket,
): TrafficLogger {
  const entry: TrafficLogEntry = {
    playerId: packet.playerId,
    packetType: packet.type,
    size: packet.payload.length,
    timestamp: packet.timestamp,
    tick: packet.tick,
    sequenceNumber: packet.sequenceNumber,
  };

  // Enforce maximum log entries
  if (logger.entries.length >= MAX_LOG_ENTRIES) {
    logger.entries.shift();
  }

  logger.entries.push(entry);
  return logger;
}

/**
 * Retrieves all traffic log entries.
 */
export function getTrafficEntries(logger: TrafficLogger): TrafficLogEntry[] {
  return [...logger.entries];
}

/**
 * Retrieves entries filtered by packet type.
 */
export function getEntriesByType(
  logger: TrafficLogger,
  packetType: string,
): TrafficLogEntry[] {
  return logger.entries.filter((e) => e.packetType === packetType);
}

/**
 * Retrieves entries within a timestamp range.
 */
export function getEntriesInRange(
  logger: TrafficLogger,
  start: number,
  end: number,
): TrafficLogEntry[] {
  return logger.entries.filter((e) => e.timestamp >= start && e.timestamp <= end);
}

/**
 * Calculates summary statistics for the logged traffic.
 */
export function getTrafficSummary(logger: TrafficLogger): {
  totalPackets: number;
  totalBytes: number;
  avgPacketSize: number;
  packetTypes: Set<string>;
  timeRange: { start: number; end: number } | null;
} {
  const entries = logger.entries;

  if (entries.length === 0) {
    return {
      totalPackets: 0,
      totalBytes: 0,
      avgPacketSize: 0,
      packetTypes: new Set(),
      timeRange: null,
    };
  }

  const totalBytes = entries.reduce((sum, e) => sum + e.size, 0);
  const packetTypes = new Set(entries.map((e) => e.packetType));

  const timestamps = entries.map((e) => e.timestamp);
  const timeRange = timestamps.length > 0
    ? { start: Math.min(...timestamps), end: Math.max(...timestamps) }
    : null;

  return {
    totalPackets: entries.length,
    totalBytes,
    avgPacketSize: Math.round(totalBytes / entries.length),
    packetTypes,
    timeRange,
  };
}
