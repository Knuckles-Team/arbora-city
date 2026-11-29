// GAME-SERVERLIST-SORT-R004 — Sort by name

/** Sorts servers by name */
export class NameSort {
  /** Sort alphabetically */
  apply<T extends { name: string }>(servers: T[], ascending = true): T[] {
    return [...servers].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return ascending ? cmp : -cmp;
    });
  }
}
