// <GAME-NETWORKING-LAG-COMP-R005>
import type { StateHistory } from './history.js';

/** Clears old state from a history. */
export class StateHistoryClear {
  private readonly history: StateHistory;
  private readonly maxAgeMs: number;
  constructor(history: StateHistory, maxAgeMs = 1000) { this.history = history; this.maxAgeMs = maxAgeMs; }
  clear(now: number): number { return this.history.prune(now - this.maxAgeMs); }
}
