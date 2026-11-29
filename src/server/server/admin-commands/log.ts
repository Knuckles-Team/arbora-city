// GAME-SERVER-ADMIN-CMDS-R004 — Admin command logging

export interface AdminCommandLog {
  /** When the command was executed (ms since epoch) */
  timestamp: number;
  /** Player ID of the admin */
  playerId: string;
  /** Display name of the admin */
  playerName: string;
  /** Command that was executed */
  command: string;
  /** Raw arguments (as typed) */
  args: string;
  /** Whether the command succeeded */
  success: boolean;
  /** Result message */
  message: string;
}

/** In-memory audit log for admin commands */
export class AdminCommandLogger {
  private readonly logs: AdminCommandLog[] = [];
  private readonly maxEntries: number;

  constructor(maxEntries = 10000) {
    this.maxEntries = maxEntries;
  }

  /** Log a command execution */
  log(entry: AdminCommandLog): void {
    this.logs.push(entry);
    // Trim oldest entries if over limit
    if (this.logs.length > this.maxEntries) {
      const overflow = this.logs.length - this.maxEntries;
      this.logs.splice(0, overflow);
    }
  }

  /** Get recent logs, newest first */
  getRecent(limit = 50): AdminCommandLog[] {
    return [...this.logs].reverse().slice(0, limit);
  }

  /** Get all logs */
  getAll(): AdminCommandLog[] {
    return [...this.logs];
  }

  /** Filter logs by player */
  getByPlayer(playerId: string): AdminCommandLog[] {
    return this.logs.filter((l) => l.playerId === playerId);
  }

  /** Filter logs by date range */
  getByTimeRange(startMs: number, endMs: number): AdminCommandLog[] {
    return this.logs.filter((l) => l.timestamp >= startMs && l.timestamp <= endMs);
  }

  /** Filter logs by success status */
  getByStatus(success: boolean): AdminCommandLog[] {
    return this.logs.filter((l) => l.success === success);
  }

  /** Search logs by keyword in command or message */
  search(keyword: string): AdminCommandLog[] {
    const lower = keyword.toLowerCase();
    return this.logs.filter(
      (l) =>
        l.command.toLowerCase().includes(lower) ||
        l.message.toLowerCase().includes(lower) ||
        l.args.toLowerCase().includes(lower),
    );
  }

  /** Clear all logs */
  clear(): void {
    this.logs.length = 0;
  }

  /** Total log count */
  get size(): number {
    return this.logs.length;
  }

  /** Get log entry by index */
  at(index: number): AdminCommandLog | undefined {
    return this.logs[index];
  }

  /** Serialize logs to JSON string */
  toJson(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /** Deserialize logs from JSON string */
  fromJson(json: string): void {
    try {
      const parsed = JSON.parse(json) as AdminCommandLog[];
      this.logs.length = 0;
      this.logs.push(...parsed);
    } catch {
      // Invalid JSON — keep existing logs
    }
  }
}
