// GAME-DEPLOY-LOGGING-R004 — Filter logs

import type { LogEntry, LogLevel } from './write.js';

export interface LogFilterOptions {
  level?: LogLevel;
  startTime?: number;
  endTime?: number;
  source?: string;
}

/** Filters log entries */
export class LogFilter {
  /** Filter entries by options */
  filter(entries: LogEntry[], options: LogFilterOptions): LogEntry[] {
    return entries.filter((e) => {
      if (options.level && e.level !== options.level) return false;
      if (options.startTime && e.timestamp < options.startTime) return false;
      if (options.endTime && e.timestamp > options.endTime) return false;
      if (options.source && e.source !== options.source) return false;
      return true;
    });
  }
}
