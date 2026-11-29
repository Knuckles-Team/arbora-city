// GAME-SERVERLIST-FILTERS-R001 — Filter by player count

export interface PlayerCountFilterConfig {
  /** Minimum players */
  minPlayers?: number;
  /** Maximum players */
  maxPlayers?: number;
  /** Exact player count */
  exact?: number;
}

/** Filters servers by player count */
export class PlayerCountFilter {
  /** Apply player count filter */
  apply<T extends { playerCount: number }>(servers: T[], config: PlayerCountFilterConfig): T[] {
    let result = servers;
    if (config.exact !== undefined) {
      result = result.filter((s) => s.playerCount === config.exact);
    } else {
      if (config.minPlayers !== undefined) {
        result = result.filter((s) => s.playerCount >= config.minPlayers!);
      }
      if (config.maxPlayers !== undefined) {
        result = result.filter((s) => s.playerCount <= config.maxPlayers!);
      }
    }
    return result;
  }
}
