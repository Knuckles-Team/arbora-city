// GAME-SERVERLIST-SORT-R001 — Sort by player count

/** Sorts servers by player count */
export class PlayerCountSort {
  /** Sort descending (most players first) */
  apply<T extends { playerCount: number }>(servers: T[], descending = true): T[] {
    return [...servers].sort((a, b) => descending ? b.playerCount - a.playerCount : a.playerCount - b.playerCount);
  }
}
