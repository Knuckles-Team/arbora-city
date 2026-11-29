// GAME-DEPLOY-LOGGING-R006 — Clear old logs

import type { LogEntry } from './write.js';

/** Clears old log entries */
export class LogClearer {
  /** Remove entries older than a timestamp */
  removeOlderThan(entries: LogEntry[], since: number): LogEntry[] {
    return entries.filter((e) => e.timestamp >= since);
  }

  /** Clear all entries */
  clear(entries: LogEntry[]): void {
    entries.length = 0;
  }

  /** Keep only the last N entries */
  keepRecent(entries: LogEntry[], keep: number): LogEntry[] {
    return entries.slice(-keep);
  }
}
