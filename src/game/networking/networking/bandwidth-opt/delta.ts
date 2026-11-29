// <GAME-NETWORKING-BW-OPT-R002>
/** Produces delta updates containing only changed numeric fields. */
export class OptimizedDelta {
  private last: Record<string, number> = {};
  diff(next: Record<string, number>): Record<string, number> {
    const delta: Record<string, number> = {};
    for (const [k, v] of Object.entries(next)) if (this.last[k] !== v) delta[k] = v;
    this.last = { ...this.last, ...next };
    return delta;
  }
  reset(): void { this.last = {}; }
}
