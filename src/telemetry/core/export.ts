// GAME-TELEMETRY-CORE-R008 — Telemetry data export

import type { TelemetryReport } from './report.js';

export interface ExportFormat {
  format: 'json' | 'csv' | 'protobuf';
  timestamp: number;
}

/**
 * Exports telemetry data as JSON.
 * Returns a JSON string of the report.
 * <GAME-TELEMETRY-CORE-R008>
 */
export function exportJson(report: TelemetryReport): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Exports telemetry data as CSV.
 * Flattens the report into comma-separated values.
 * <GAME-TELEMETRY-CORE-R008>
 */
export function exportCsv(report: TelemetryReport): string {
  const header = 'timestamp,avgFps,avgLatencyMs,sessionDurationSec';
  const actionFields = Object.keys(report.actionCounts || {}).map(
    (k) => `actions_${k}`,
  );
  const allFields = [header, ...actionFields].join(',');

  const actionValues = Object.values(report.actionCounts || {}).join(',');
  const row = [
    report.timestamp,
    report.avgFps,
    report.avgLatencyMs,
    report.sessionDurationSec,
    actionValues,
  ].join(',');

  return `${allFields}\n${row}`;
}

/**
 * Exports telemetry data in the specified format.
 * <GAME-TELEMETRY-CORE-R008>
 */
export function exportData(
  report: TelemetryReport,
  format: ExportFormat['format'] = 'json',
): string {
  if (format === 'json') return exportJson(report);
  if (format === 'csv') return exportCsv(report);
  // Protobuf would serialize here in production
  return exportJson(report);
}
