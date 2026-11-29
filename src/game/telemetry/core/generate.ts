// GAME-TELEMETRY-CORE-R007 — Analytics report generation

import type { TelemetryReport } from './report.js';
import type { MemoryUsage } from './memory.js';
import type { LatencySample } from './latency.js';
import type { PlayerAction } from './actions.js';

export interface DetailedReport {
  summary: TelemetryReport;
  fpsDistribution: FpsDistribution;
  latencyTrend: number[];
  memoryTrend: number[];
  topActions: ActionSummary[];
}

export interface FpsDistribution {
  low: number; // frames below 30
  medium: number; // frames 30-59
  high: number; // frames 60+
  total: number;
}

export interface ActionSummary {
  type: string;
  count: number;
  uniquePlayers: number;
}

/**
 * Generates a detailed analytics report from collected data.
 * <GAME-TELEMETRY-CORE-R007>
 */
export function generateReport(
  fpsSamples: number[],
  memorySamples: MemoryUsage[],
  latencySamples: LatencySample[],
  actions: PlayerAction[],
  avgFps: number,
  sessionDurationSec: number,
): DetailedReport {
  const distribution = computeFpsDistribution(fpsSamples);
  const latencyTrend = latencySamples.map((s) => s.roundTripMs);
  const memoryTrend = memorySamples.map((m) => m.usedJsHeap);

  const actionSummary = computeActionSummary(actions);

  const summary = {
    timestamp: Date.now(),
    avgFps,
    memory: memorySamples[memorySamples.length - 1] ?? null,
    avgLatencyMs: latencyTrend.length > 0
      ? Math.round(latencyTrend.reduce((a, b) => a + b, 0) / latencyTrend.length)
      : 0,
    sessionDurationSec,
    actionCounts: actionSummary.reduce(
      (acc, a) => ({ ...acc, [a.type]: a.count }),
      {} as Record<string, number>,
    ),
  };

  return {
    summary,
    fpsDistribution: distribution,
    latencyTrend,
    memoryTrend,
    topActions: actionSummary,
  };
}

/**
 * Categorizes FPS samples into low/medium/high buckets.
 * <GAME-TELEMETRY-CORE-R007>
 */
function computeFpsDistribution(samples: number[]): FpsDistribution {
  let low = 0, medium = 0, high = 0;
  for (const fps of samples) {
    if (fps < 30) low++;
    else if (fps < 60) medium++;
    else high++;
  }
  return { low, medium, high, total: samples.length };
}

/**
 * Summarizes player actions by type and player.
 * <GAME-TELEMETRY-CORE-R007>
 */
function computeActionSummary(actions: PlayerAction[]): ActionSummary[] {
  const map = new Map<string, { count: number; players: Set<string> }>();

  for (const action of actions) {
    const entry = map.get(action.type) ?? { count: 0, players: new Set() };
    entry.count++;
    entry.players.add(action.playerId);
    map.set(action.type, entry);
  }

  return Array.from(map.entries())
    .map(([type, data]) => ({ type, count: data.count, uniquePlayers: data.players.size }))
    .sort((a, b) => b.count - a.count);
}
