// GAME-TELEMETRY-CORE — Public API for telemetry core

export { collectFramerate, FramerateCollector } from './framerate.js';
export type { MemoryUsage } from './memory.js';
export { collectMemory, formatMemory, getMemoryPressure } from './memory.js';
export { measureLatency, collectLatency, averageLatency, type LatencySample } from './latency.js';
export { SessionTimer } from './duration.js';
export { collectAction, ActionCollector, type PlayerAction, type ActionType } from './actions.js';
export { createReport, drainReports, reportMetrics, type TelemetryReport } from './report.js';
export { generateReport, type DetailedReport, type FpsDistribution, type ActionSummary } from './generate.js';
export { exportData, type ExportFormat } from './export.js';
