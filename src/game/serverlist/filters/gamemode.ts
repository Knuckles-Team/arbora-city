// GAME-SERVERLIST-FILTERS-R002 — Filter by game mode

/** Filters servers by game mode */
export class GameModeFilter {
  /** Filter by exact game mode */
  byMode(servers: Array<{ gameMode: string }>, mode: string): typeof servers {
    return servers.filter((s) => s.gameMode === mode);
  }

  /** Filter by game mode containing a string */
  byModeContains(servers: Array<{ gameMode: string }>, search: string): typeof servers {
    return servers.filter((s) => s.gameMode.toLowerCase().includes(search.toLowerCase()));
  }
}
