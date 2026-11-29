// GAME-SERVERLIST-SORT-R003 — Sort by rating

/** Sorts servers by rating */
export class RatingSort {
  /** Sort descending (highest rating first) */
  apply<T extends { rating: number }>(servers: T[], descending = true): T[] {
    return [...servers].sort((a, b) => descending ? b.rating - a.rating : a.rating - b.rating);
  }
}
