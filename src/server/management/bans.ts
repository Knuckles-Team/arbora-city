// GAME-SERVER-MANAGEMENT-R005 — Ban management

export interface BanEntry {
  /** Unique ban ID */
  id: string;
  /** Player ID that is banned */
  playerId: string;
  /** Display name at ban time */
  displayName: string;
  /** Reason for ban */
  reason: string;
  /** Ban type */
  type: 'temporary' | 'permanent';
  /** Duration in ms (0 for permanent) */
  durationMs: number;
  /** Ban start timestamp */
  issuedAt: number;
  /** Who issued the ban */
  issuedBy: string;
}

export interface BanFilter {
  playerId?: string;
  displayName?: string;
  reason?: string;
  type?: 'temporary' | 'permanent';
  issuedBy?: string;
}

/** Manages server bans */
export class BanManager {
  private readonly bans = new Map<string, BanEntry>();
  private nextId = 1;

  /** Add a ban */
  addBan(playerId: string, displayName: string, reason: string, type: 'temporary' | 'permanent' = 'permanent', durationMs = 0, issuedBy: string = 'system'): BanEntry {
    const entry: BanEntry = {
      id: `ban-${this.nextId++}`,
      playerId,
      displayName,
      reason,
      type,
      durationMs,
      issuedAt: Date.now(),
      issuedBy,
    };
    this.bans.set(entry.id, entry);
    return entry;
  }

  /** Remove a ban */
  removeBan(banId: string): { success: boolean; error?: string } {
    if (!this.bans.has(banId)) return { success: false, error: 'Ban not found' };
    this.bans.delete(banId);
    return { success: true };
  }

  /** Remove a ban by player ID */
  removeBanByPlayer(playerId: string): void {
    for (const [id, ban] of this.bans) {
      if (ban.playerId === playerId) {
        this.bans.delete(id);
      }
    }
  }

  /** Query bans with optional filter */
  query(filter?: BanFilter): BanEntry[] {
    let results = Array.from(this.bans.values());
    if (filter) {
      if (filter.playerId) results = results.filter((b) => b.playerId === filter.playerId);
      if (filter.displayName) results = results.filter((b) => b.displayName.includes(filter.displayName!));
      if (filter.reason) results = results.filter((b) => b.reason.includes(filter.reason!));
      if (filter.type) results = results.filter((b) => b.type === filter.type);
      if (filter.issuedBy) results = results.filter((b) => b.issuedBy === filter.issuedBy);
    }
    return results;
  }

  /** Check if a player is currently banned */
  isBanned(playerId: string): BanEntry | undefined {
    for (const ban of this.bans.values()) {
      if (ban.playerId === playerId) {
        if (ban.type === 'temporary' && Date.now() - ban.issuedAt > ban.durationMs) {
          // Expired — remove it
          this.bans.delete(ban.id);
          continue;
        }
        return ban;
      }
    }
    return undefined;
  }

  /** Get all bans */
  getAll(): BanEntry[] {
    return Array.from(this.bans.values());
  }

  /** Get a ban by ID */
  getById(id: string): BanEntry | undefined {
    return this.bans.get(id);
  }

  /** Count of active bans */
  get count(): number {
    return this.bans.size;
  }
}
