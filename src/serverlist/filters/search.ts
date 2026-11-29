// GAME-SERVERLIST-FILTERS-R003 — Search server name

/** Searches server names and descriptions */
export class ServerSearch {
  /** Search by name */
  searchName(servers: Array<{ name: string }>, term: string): typeof servers {
    const lower = term.toLowerCase();
    return servers.filter((s) => s.name.toLowerCase().includes(lower));
  }

  /** Search by name and description */
  searchAll(servers: Array<{ name: string; description?: string }>, term: string): typeof servers {
    const lower = term.toLowerCase();
    return servers.filter(
      (s) =>
        s.name.toLowerCase().includes(lower) ||
        (s.description && s.description.toLowerCase().includes(lower)),
    );
  }

  /** Exact match */
  exactMatch(servers: Array<{ name: string }>, term: string): typeof servers {
    return servers.filter((s) => s.name === term);
  }
}
