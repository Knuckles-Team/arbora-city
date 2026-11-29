// spec: GAME-MCP-ANALYTICS
// MCP analytics type definitions — telemetry events, metrics, and performance data.

import type { JsonValue } from '../core/types.js';

/** Analytics event types */
export type EventType = 'player_action' | 'game_state' | 'performance' | 'error' | 'mission_update' | 'vehicle_event';

/** A telemetry event recorded during gameplay */
export interface AnalyticsEvent {
  id: string;
  type: EventType;
  timestamp: number;
  playerId?: string;
  data: Record<string, JsonValue>;
}

/** Performance metrics snapshot */
export interface PerformanceMetrics {
  fps: number;
  memoryUsed: number;
  cpuUsage: number;
  networkLatency: number;
  playerCount: number;
  frameTime: number;
  drawCalls: number;
  activeObjects: number;
}

/** Analytics config for the MCP analytics module */
export interface AnalyticsConfig {
  enabled: boolean;
  sampleRate: number;
  flushIntervalMs: number;
  maxEventsPerFlush: number;
  anonymizePlayerData: boolean;
}

/** Aggregated metrics for dashboard display */
export interface AggregatedMetrics {
  period: string;
  avgFps: number;
  avgLatency: number;
  totalEvents: number;
  errorRate: number;
  activePlayers: number;
  peakPlayers: number;
}

export type AnalyticsHandler = (params: JsonValue) => Promise<JsonValue>;
