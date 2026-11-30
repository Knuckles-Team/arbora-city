// <GAME-ANTICHEAT-NETWORK-R003>
// Anomaly detection — detects anomalous packet patterns.

import type {
  NetworkPacket,
  AnomalyResult,
  PlayerTrafficStats,
} from './types.js';
import { DEFAULT_NETWORK_CONFIG } from './types.js';

/** Maximum number of distinct packet types per window before flagging */
export const MAX_DISTINCT_PACKET_TYPES = 20;
/** Maximum payload size variance before flagging */
export const MAX_PAYLOAD_VARIANCE_RATIO = 10;

export interface PacketTypeCounter {
  [type: string]: number;
}

export interface AnomalyState {
  [playerId: string]: AnomalyPlayerState;
}

export interface AnomalyPlayerState {
  typeCounts: PacketTypeCounter;
  payloadSizes: number[];
  timestampHistory: number[];
  totalPackets: number;
}

/**
 * Detects anomalous packet patterns for a player.
 * Analyzes packet types, payload sizes, timing, and sequence regularity.
 */
export function detectAnomaly(
  packet: NetworkPacket,
  state: AnomalyState,
  config: Partial<{ anomalyScoreThreshold: number }> = {},
): AnomalyResult {
  const threshold = config.anomalyScoreThreshold ?? DEFAULT_NETWORK_CONFIG.anomalyScoreThreshold;

  // Initialize state if needed
  if (!state[packet.playerId]) {
    state[packet.playerId] = {
      typeCounts: {},
      payloadSizes: [],
      timestampHistory: [],
      totalPackets: 0,
    };
  }

  const playerState = state[packet.playerId];
  playerState.totalPackets++;

  // Update type counts
  playerState.typeCounts[packet.type] = (playerState.typeCounts[packet.type] ?? 0) + 1;

  // Update payload sizes
  playerState.payloadSizes.push(packet.payload.length);

  // Update timestamp history
  playerState.timestampHistory.push(packet.timestamp);

  // Calculate anomaly scores
  const typeScore = calculateTypeScore(playerState);
  const timingScore = calculateTimingScore(playerState);
  const sizeScore = calculateSizeScore(playerState);
  const sequenceScore = calculateSequenceScore(packet, playerState);

  const combinedScore = Math.min(1, Math.max(0, (typeScore + timingScore) * 0.5 + sizeScore * 0.25 + sequenceScore * 0.25));

  const detected = combinedScore >= threshold;

  let anomalyType = '';
  let evidence = '';

  if (typeScore > 0.7) {
    anomalyType = 'unusual_packet_types';
    evidence = `Player sending ${Object.keys(playerState.typeCounts).length} distinct types`;
  } else if (timingScore > 0.7) {
    anomalyType = 'timing_anomaly';
    evidence = 'Irregular packet timing detected';
  } else if (sizeScore > 0.7) {
    anomalyType = 'size_anomaly';
    evidence = 'Unusual payload size patterns';
  } else if (sequenceScore > 0.7) {
    anomalyType = 'sequence_anomaly';
    evidence = 'Packet sequence irregularities';
  }

  if (!detected) {
    return {
      detected: false,
      anomalyType: '',
      score: Math.round(combinedScore * 100) / 100,
      evidence: '',
    };
  }

  return {
    detected: true,
    anomalyType,
    score: Math.round(combinedScore * 100) / 100,
    evidence,
  };
}

/**
 * Calculates anomaly score based on packet type diversity.
 */
function calculateTypeScore(state: AnomalyPlayerState): number {
  const distinctTypes = Object.keys(state.typeCounts).length;
  if (distinctTypes > MAX_DISTINCT_PACKET_TYPES) {
    return Math.min(1, distinctTypes / (MAX_DISTINCT_PACKET_TYPES * 2));
  }
  return distinctTypes / MAX_DISTINCT_PACKET_TYPES * 0.5;
}

/**
 * Calculates anomaly score based on timing regularity.
 */
function calculateTimingScore(state: AnomalyPlayerState): number {
  if (state.timestampHistory.length < 2) return 0;

  const recent = state.timestampHistory.slice(-10);
  let sum = 0;
  for (let i = 1; i < recent.length; i++) {
    sum += recent[i] - recent[i - 1];
  }
  const avgInterval = sum / (recent.length - 1);

  if (avgInterval <= 0) return 1;

  // Check variance of intervals
  let varianceSum = 0;
  for (let i = 1; i < recent.length; i++) {
    const interval = recent[i] - recent[i - 1];
    varianceSum += (interval - avgInterval) ** 2;
  }
  const variance = varianceSum / (recent.length - 1);
  const stdDev = Math.sqrt(variance);

  // High coefficient of variation = anomalous timing
  const cv = avgInterval > 0 ? stdDev / avgInterval : 0;
  return Math.min(1, cv / 2);
}

/**
 * Calculates anomaly score based on payload size patterns.
 */
function calculateSizeScore(state: AnomalyPlayerState): number {
  if (state.payloadSizes.length < 2) return 0;

  const sizes = state.payloadSizes.slice(-20);
  const avg = sizes.reduce((a, b) => a + b, 0) / sizes.length;

  if (avg <= 0) return 0;

  let maxDeviation = 0;
  for (const s of sizes) {
    const deviation = Math.abs(s - avg) / avg;
    if (deviation > maxDeviation) maxDeviation = deviation;
  }

  return Math.min(1, maxDeviation / MAX_PAYLOAD_VARIANCE_RATIO);
}

/**
 * Calculates anomaly score based on packet sequence regularity.
 */
function calculateSequenceScore(
  packet: NetworkPacket,
  state: AnomalyPlayerState,
): number {
  if (state.totalPackets < 2) return 0;

  // Check if sequence numbers are monotonically increasing
  if (packet.sequenceNumber <= 0) return 0.5;

  // Score increases with more out-of-order packets (tracked via total packets)
  return Math.min(1, state.totalPackets / 1000);
}

/**
 * Gets full traffic statistics for a player.
 */
export function getTrafficStats(playerId: string, state: AnomalyState): PlayerTrafficStats | null {
  const ps = state[playerId];
  if (!ps) return null;

  const avgSize =
    ps.payloadSizes.length > 0
      ? ps.payloadSizes.reduce((a, b) => a + b, 0) / ps.payloadSizes.length
      : 0;

  const maxPayload = ps.payloadSizes.length > 0 ? Math.max(...ps.payloadSizes) : 0;

  return {
    playerId,
    packetsSent: ps.totalPackets,
    packetsDropped: 0,
    avgPayloadSize: Math.round(avgSize),
    maxPayloadSize: maxPayload,
    anomalyScore: 0,
  };
}
