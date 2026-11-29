// GAME-DEPLOY-LOGGING-R001 — Log writing

const levelOrder: Record<string, number> = { debug: 0, info: 1, warn: 2, error: 3 };

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: number;
  level: LogLevel;
  message: string;
  source?: string;
  details?: Record<string, unknown>;
}

/** Writes log entries */
export class LogWriter {
  private entries: LogEntry[] = [];
  private currentLevel: LogLevel = 'debug';

  /** Write a log entry */
  write(level: LogLevel, message: string, source?: string, details?: Record<string, unknown>): void {
    if (levelOrder[level] < levelOrder[this.currentLevel]) return;
    this.entries.push({ timestamp: Date.now(), level, message, source, details });
    if (this.entries.length > 100000) {
      this.entries.splice(0, this.entries.length - 100000);
    }
  }

  /** Write an info log */
  info(message: string, source?: string): void { this.write('info', message, source); }
  /** Write a warn log */
  warn(message: string, source?: string): void { this.write('warn', message, source); }
  /** Write an error log */
  error(message: string, source?: string): void { this.write('error', message, source); }
  /** Write a debug log */
  debug(message: string, source?: string): void { this.write('debug', message, source); }

  /** Get all entries */
  getEntries(): LogEntry[] { return [...this.entries]; }

  /** Get recent entries */
  getRecent(count = 100): LogEntry[] { return [...this.entries].reverse().slice(0, count); }
}
