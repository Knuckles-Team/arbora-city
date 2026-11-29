// GAME-SERVER-MANAGEMENT-R004 — Player management

export interface PlayerInfo {
  playerId: string;
  displayName: string;
  connectedAt: number;
  ipAddress: string;
  ping: number;
  score: number;
  team?: string;
}

export interface PlayerAction {
  playerId: string;
  action: 'kick' | 'ban' | 'mute' | 'move-team' | 'set-freecam';
  reason?: string;
  metadata?: Record<string, string>;
}

export class PlayerManager {
  private readonly players = new Map<string, PlayerInfo>();
  private readonly banned = new Map<string, BanInfo>();

  /** Register a connected player */
  connect(player: PlayerInfo): void {
    this.players.set(player.playerId, player);
  }

  /** Disconnect a player */
  disconnect(playerId: string): PlayerInfo | undefined {
    return this.players.delete(playerId) ? this.players.get(playerId) : undefined;
  }

  /** Remove a player from the server */
  kick(playerId: string): { success: boolean; message: string } {
    if (!this.players.has(playerId)) {
      return { success: false, message: `Player not found: ${playerId}` };
    }
    this.players.delete(playerId);
    return { success: true, message: `Kicked player ${playerId}` };
  }

  /** Ban a player */
  ban(playerId: string, durationMs: number, reason?: string): { success: boolean; message: string } {
    if (!this.players.has(playerId)) {
      return { success: false, message: `Player not found: ${playerId}` };
    }
    this.players.delete(playerId);
    this.banned.set(playerId, { playerId, reason, bannedAt: Date.now(), durationMs });
    return { success: true, message: `Banned player ${playerId}${reason ? ` (${reason})` : ''}` };
  }

  /** Unban a player */
  unban(playerId: string): { success: boolean; message: string } {
    if (!this.banned.has(playerId)) {
      return { success: false, message: `Player is not banned: ${playerId}` };
    }
    this.banned.delete(playerId);
    return { success: true, message: `Unbanned player ${playerId}` };
  }

  /** Move a player to a team */
  moveTeam(playerId: string, team: string): { success: boolean; message: string } {
    const player = this.players.get(playerId);
    if (!player) return { success: false, message: `Player not found: ${playerId}` };
    player.team = team;
    return { success: true, message: `Moved ${playerId} to ${team}` };
  }

  /** Check if a player is banned */
  isBanned(playerId: string): boolean {
    const ban = this.banned.get(playerId);
    if (!ban) return false;
    if (ban.durationMs > 0 && Date.now() - ban.bannedAt > ban.durationMs) {
      this.banned.delete(playerId);
      return false;
    }
    return true;
  }

  /** Get a player by ID */
  getPlayer(playerId: string): PlayerInfo | undefined {
    return this.players.get(playerId);
  }

  /** Get all connected players */
  getPlayers(): PlayerInfo[] {
    return Array.from(this.players.values());
  }

  /** Get all bans */
  getBans(): BanInfo[] {
    return Array.from(this.banned.values());
  }

  /** Player count */
  get playerCount(): number {
    return this.players.size;
  }

  /** Ban count */
  get banCount(): number {
    return this.banned.size;
  }
}

export interface BanInfo {
  playerId: string;
  reason?: string;
  bannedAt: number;
  durationMs: number; // 0 = permanent
}
