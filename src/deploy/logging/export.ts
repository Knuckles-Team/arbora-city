// GAME-DEPLOY-LOGGING-R005 — Export logs

import type { LogEntry } from './write.js';

/** Exports logs to a file */
export class LogExporter {
  /** Export as JSON */
  exportJson(entries: LogEntry[]): string {
    return JSON.stringify(entries, null, 2);
  }

  /** Export as CSV */
  exportCsv(entries: LogEntry[]): string {
    return entries.map((e) => `${e.timestamp},${e.level},${e.message}`).join('\n');
  }

  /** Export as plain text */
  exportText(entries: LogEntry[]): string {
    return entries.map((e) => `[${new Date(e.timestamp).toISOString()}] ${e.level}: ${e.message}`).join('\n');
  }
}
