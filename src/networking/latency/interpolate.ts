// <SPEC-GAME-NETWORKING-LATENCY-R006>

/**
 * State interpolation — smoothly interpolates between two server
 * state snapshots for visual rendering between update intervals.
 */
export interface InterpolationState {
  /** Previous state snapshot. */
  previous: Record<string, unknown>;
  /** Current state snapshot. */
  current: Record<string, unknown>;
  /** Previous tick number. */
  previousTick: number;
  /** Current tick number. */
  currentTick: number;
}

export class StateInterpolator {
  /**
   * Interpolate between two states at a given alpha (0–1).
   * Alpha 0 = previous state, alpha 1 = current state.
   */
  interpolate(state: InterpolationState, alpha: number): Record<string, unknown> {
    const clampedAlpha = Math.max(0, Math.min(1, alpha));

    const result: Record<string, unknown> = {};

    // Merge all keys from both states
    const allKeys = new Set([
      ...Object.keys(state.previous),
      ...Object.keys(state.current),
    ]);

    for (const key of allKeys) {
      const prev = state.previous[key];
      const curr = state.current[key];

      if (typeof prev === 'number' && typeof curr === 'number') {
        // Interpolate numbers
        result[key] = prev + (curr - prev) * clampedAlpha;
      } else if (Array.isArray(prev) && Array.isArray(curr) && prev.length === curr.length) {
        // Interpolate vectors
        const vec: number[] = [];
        for (let i = 0; i < prev.length; i++) {
          vec.push(prev[i] + (curr[i] - prev[i]) * clampedAlpha);
        }
        result[key] = vec;
      } else {
        // Fall back to current state
        result[key] = curr;
      }
    }

    return result;
  }

  /**
   * Set up a new interpolation target.
   * Shifts the previous state to the old current.
   */
  setTarget(previous: Record<string, unknown>, previousTick: number, current: Record<string, unknown>, currentTick: number): InterpolationState {
    return { previous, previousTick, current, currentTick };
  }

  /**
   * Compute the interpolation alpha based on time elapsed.
   */
  computeAlpha(elapsedMs: number, tickIntervalMs: number): number {
    return Math.min(1, elapsedMs / tickIntervalMs);
  }
}
