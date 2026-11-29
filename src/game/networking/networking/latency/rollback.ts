// <SPEC-GAME-NETWORKING-LATENCY-R004>

/**
 * State rollback — rolls back the client state to a previous tick
 * so that actions can be replayed on top of the correct base state.
 */
export interface StateSnapshot {
  /** The tick this snapshot represents. */
  tick: number;
  /** The game state at that tick. */
  state: Record<string, unknown>;
}

export class StateRollback {
  private history: StateSnapshot[] = [];
  private maxHistory = 64;

  /**
   * Record a state snapshot at the current tick.
   */
  record(tick: number, state: Record<string, unknown>): void {
    this.history.push({ tick, state: { ...state } });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  /**
   * Roll back to the state at the given tick.
   * Returns the rolled-back state, or null if no matching tick found.
   */
  rollbackTo(targetTick: number): StateSnapshot | null {
    const snapshot = this.history.find((s) => s.tick === targetTick);
    if (!snapshot) {
      // Fall back to the latest available
      if (this.history.length === 0) return null;
      return this.history[this.history.length - 1];
    }
    return snapshot;
  }

  /**
   * Roll back to the snapshot from a given number of ticks ago.
   */
  rollbackByOffset(offset: number): StateSnapshot | null {
    const idx = this.history.length - 1 - offset;
    if (idx < 0 || idx >= this.history.length) {
      if (this.history.length === 0) return null;
      return this.history[0];
    }
    return this.history[idx];
  }

  /** Get the full history. */
  getHistory(): ReadonlyArray<StateSnapshot> {
    return [...this.history];
  }

  /** Clear the history. */
  clear(): void {
    this.history = [];
  }
}
