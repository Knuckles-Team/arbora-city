// GAME-SERVERLIST-FAVORITES-R001 — Adding a server to favorites

export interface FavoriteEntry {
  serverId: string;
  serverName: string;
  addedAt: number;
}

/** Manages adding servers to favorites */
export class FavoriteManager {
  private favorites = new Map<string, FavoriteEntry>();

  /** Add a server to favorites */
  add(serverId: string, serverName: string): { success: boolean; error?: string } {
    if (this.favorites.has(serverId)) {
      return { success: false, error: 'Server already in favorites' };
    }
    this.favorites.set(serverId, { serverId, serverName, addedAt: Date.now() });
    return { success: true };
  }

  /** Check if a server is favorited */
  isFavorite(serverId: string): boolean {
    return this.favorites.has(serverId);
  }

  /** Get all favorites */
  getAll(): FavoriteEntry[] {
    return Array.from(this.favorites.values());
  }

  /** Get a specific favorite */
  get(serverId: string): FavoriteEntry | undefined {
    return this.favorites.get(serverId);
  }

  get count(): number {
    return this.favorites.size;
  }
}
