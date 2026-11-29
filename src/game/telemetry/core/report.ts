// GAME-TELEMETRY-CORE-R005 — Telemetry metrics reporting

import type { MemoryUsage } from './memory.js';
import type { LatencySample } from './latency.js';
import type { PlayerAction } from './actions.js';

export interface TelemetryReport {
  /** Timestamp of the report */
  timestamp: number;
  /** Average FPS over the period */
  avgFps: number;
  /** Memory usage snapshot */
  memory: MemoryUsage | null;
  /** Average network latency */
  avgLatencyMs: number;
  /** Session duration in seconds */
  sessionDurationSec: number;
  /** Player action summary */
  actionCounts: Record<string, number>;
}

/**
 * Aggregates all telemetry data into a single report.
 * <GAME-TELEMETRY-CORE-R005>
 */
export function createReport(
  avgFps: number,
  memory: MemoryUsage | null,
  latencySamples: LatencySample[],
  sessionDurationSec: number,
  actions: PlayerAction[],
): TelemetryReport {
  const avgLatency = latencySamples.length > 0
    ? Math.round(
        latencySamples.reduce((sum, s) => sum + s.roundTripMs, 0) / latencySamples.length,
      )
    : 0;

  const actionCounts: Record<string, number> = {};
  for (const action of actions) {
    actionCounts[action.type] = (actionCounts[action.type] ?? 0) + 1;
  }

  return {
    timestamp: Date.now(),
    avgFps,
    memory,
    avgLatencyMs: avgLatency,
    sessionDurationSec,
    actionCounts,
  };
}

/**
 * Sends a report to the analytics endpoint.
 * In production this posts to an analytics server.
 * <GAME-TELEMETRY-CORE-R005>
 */
export function reportMetrics(report: TelemetryReport): boolean {
  // In production: POST to analytics endpoint
  // fetch('/api/telemetry', { method: 'POST', body: JSON.stringify(report) });
  // eslint-disable-next-line no-console
  console.log('[Telemetry] Report:', report);
  return true;
}
