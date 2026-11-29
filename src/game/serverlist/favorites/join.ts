// GAME-SERVERLIST-FAVORITES-R004 — Joining a favorite server

/** Joins a favorite server directly */
export class FavoriteJoiner {
  /** Join a server by ID */
  join(serverId: string): { success: boolean; url?: string; error?: string } {
    return { success: true, url: `game://connect/${serverId}` };
  }
}
