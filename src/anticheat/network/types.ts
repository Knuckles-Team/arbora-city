// <SPEC-ID>-R001
// Network anti-cheat shared types and interfaces

import type { SeverityLevel } from '../core/types.js';

export interface NetworkPacket {
  playerId: string;
  tick: number;
  type: string;
  payload: Buffer | Uint8Array;
  timestamp: number;
  sequenceNumber: number;
}

export interface PacketValidationResult {
  valid: boolean;
  reason: string;
}

export interface RateLimitResult {
  allowed: boolean;
  currentRate: number;
  maxRate: number;
  windowMs: number;
}

export interface AnomalyResult {
  detected: boolean;
  anomalyType: string;
  score: number;
  evidence: string;
}

export interface TrafficLogEntry {
  playerId: string;
  packetType: string;
  size: number;
  timestamp: number;
  tick: number;
  sequenceNumber: number;
}

export interface PacketRateWindow {
  count: number;
  windowStart: number;
  windowEnd: number;
}

export interface PlayerTrafficStats {
  playerId: string;
  packetsSent: number;
  packetsDropped: number;
  avgPayloadSize: number;
  maxPayloadSize: number;
  anomalyScore: number;
}

export interface NetworkAntiCheatConfig {
  maxPacketSize: number;
  maxPacketsPerSecond: number;
  windowDurationMs: number;
  anomalyScoreThreshold: number;
  maxSequenceGap: number;
}

export const DEFAULT_NETWORK_CONFIG: NetworkAntiCheatConfig = {
  maxPacketSize: 4096,
  maxPacketsPerSecond: 30,
  windowDurationMs: 1000,
  anomalyScoreThreshold: 0.8,
  maxSequenceGap: 10,
};
