// GAME-DEPLOY-LOGGING-R003 — Search logs

import type { LogEntry } from './write.js';

/** Searches log entries by term */
export class LogSearch {
  /** Search by keyword */
  search(entries: LogEntry[], term: string): LogEntry[] {
    const lower = term.toLowerCase();
    return entries.filter(
      (e) => e.message.toLowerCase().includes(lower) || (e.source && e.source.toLowerCase().includes(lower)),
    );
  }

  /** Search with regex */
  searchRegex(entries: LogEntry[], pattern: RegExp): LogEntry[] {
    return entries.filter((e) => pattern.test(e.message));
  }
}
