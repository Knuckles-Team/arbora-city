// GAME-SERVERLIST-FAVORITES-R002 — Removing from favorites

/** Removes servers from favorites */
export class FavoriteRemover {
  /** Remove a server from favorites */
  remove(favorites: Map<string, { serverId: string; serverName: string; addedAt: number }>, serverId: string): boolean {
    return favorites.delete(serverId);
  }
}
