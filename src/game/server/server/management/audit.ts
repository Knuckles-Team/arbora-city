// GAME-SERVER-MANAGEMENT-R008 — Admin activity audit logging

export interface AuditEntry {
  /** When the action occurred */
  timestamp: number;
  /** Admin who performed the action */
  adminId: string;
  /** Admin display name */
  adminName: string;
  /** Action type */
  action: 'kick' | 'ban' | 'unban' | 'restart' | 'config_change' | 'mute' | 'teleport' | 'login' | 'logout';
  /** Target player ID (if applicable) */
  targetPlayerId?: string;
  /** Target player name (if applicable) */
  targetPlayerName?: string;
  /** Details of the action */
  details: string;
  /** Server ID (if applicable) */
  serverId?: string;
}

/** In-memory audit log for admin activities */
export class AuditLogger {
  private readonly entries: AuditEntry[] = [];
  private readonly maxEntries: number;

  constructor(maxEntries = 50000) {
    this.maxEntries = maxEntries;
  }

  /** Record an admin action */
  record(entry: Omit<AuditEntry, 'timestamp'>): void {
    this.entries.push({ ...entry, timestamp: Date.now() });
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }
  }

  /** Get recent entries, newest first */
  getRecent(limit = 100): AuditEntry[] {
    return [...this.entries].reverse().slice(0, limit);
  }

  /** Get all entries */
  getAll(): AuditEntry[] {
    return [...this.entries];
  }

  /** Filter by admin */
  getByAdmin(adminId: string): AuditEntry[] {
    return this.entries.filter((e) => e.adminId === adminId);
  }

  /** Filter by action type */
  getByAction(action: AuditEntry['action']): AuditEntry[] {
    return this.entries.filter((e) => e.action === action);
  }

  /** Filter by target player */
  getByTarget(targetPlayerId: string): AuditEntry[] {
    return this.entries.filter((e) => e.targetPlayerId === targetPlayerId);
  }

  /** Filter by server */
  getByServer(serverId: string): AuditEntry[] {
    return this.entries.filter((e) => e.serverId === serverId);
  }

  /** Time range filter */
  getByTimeRange(start: number, end: number): AuditEntry[] {
    return this.entries.filter((e) => e.timestamp >= start && e.timestamp <= end);
  }

  /** Search in details */
  search(query: string): AuditEntry[] {
    const lower = query.toLowerCase();
    return this.entries.filter(
      (e) =>
        e.details.toLowerCase().includes(lower) ||
        e.adminName.toLowerCase().includes(lower),
    );
  }

  /** Clear all entries */
  clear(): void {
    this.entries.length = 0;
  }

  /** Entry count */
  get count(): number {
    return this.entries.length;
  }

  /** Serialize for persistence */
  toJson(): string {
    return JSON.stringify(this.entries);
  }

  /** Deserialize from persistence */
  fromJson(json: string): void {
    try {
      this.entries.length = 0;
      this.entries.push(...JSON.parse(json));
    } catch {
      // Corrupted — ignore
    }
  }
}
