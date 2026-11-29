// GAME-DEPLOY-METRICS-R003 — Player count monitoring

export interface PlayerCountData {
  count: number;
  peak: number;
  timestamp: number;
}

/** Collects player count metrics */
export class PlayerCountMonitor {
  private currentCount = 32;
  private peak = 48;

  getCount(): PlayerCountData {
    return { count: this.currentCount, peak: this.peak, timestamp: Date.now() };
  }

  /** Update the current player count */
  update(count: number): void {
    this.currentCount = count;
    if (count > this.peak) this.peak = count;
  }
}
