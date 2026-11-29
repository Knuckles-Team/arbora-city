// GAME-SERVERLIST-FAVORITES-R003 — Displaying favorites

export interface DisplayedFavorite {
  serverId: string;
  serverName: string;
  timeAgo: string;
  online: boolean;
  playerCount?: number;
}

/** Formats favorites for display */
export class FavoriteDisplay {
  /** Format favorites for display */
  format(
    favorites: Array<{ serverId: string; serverName: string; addedAt: number }>,
    serverStatus?: Map<string, { online: boolean; playerCount: number }>,
  ): DisplayedFavorite[] {
    return favorites.map((f) => {
      const status = serverStatus?.get(f.serverId);
      return {
        serverId: f.serverId,
        serverName: f.serverName,
        timeAgo: this.getTimeAgo(f.addedAt),
        online: status?.online ?? true,
        playerCount: status?.playerCount,
      };
    });
  }

  private getTimeAgo(timestamp: number): string {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60_000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}
