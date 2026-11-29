// GAME-SERVERLIST-SORT-R002 — Sort by ping

/** Sorts servers by ping */
export class PingSort {
  /** Sort ascending (lowest ping first) */
  apply<T extends { ping: number }>(servers: T[], descending = false): T[] {
    return [...servers].sort((a, b) => descending ? b.ping - a.ping : a.ping - b.ping);
  }
}
