// GAME-SERVERLIST-SORT-R005 — Toggle sort direction

export type Direction = 'asc' | 'desc';

/** Manages sort direction */
export class SortDirection {
  private direction: Direction = 'desc';

  /** Toggle direction */
  toggle(): Direction {
    this.direction = this.direction === 'desc' ? 'asc' : 'desc';
    return this.direction;
  }

  /** Set direction */
  set(d: Direction): void { this.direction = d; }

  /** Get current direction */
  get(): Direction { return this.direction; }

  /** Get sort function for ascending */
  asc<T>(fn: (a: T, b: T) => number): (a: T, b: T) => number {
    return this.direction === 'desc' ? fn : (a, b) => -fn(a, b);
  }
}
