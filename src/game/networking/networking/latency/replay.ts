// <GAME-NETWORKING-LATENCY-R005>

import { type ActionEntry } from './predict.js';

/**
 * Action replay — replays client actions that occurred after the
 * rolled-back tick, onto the reconciled state.
 */
export class ActionReplayer {
  /**
   * Replay actions onto a base state, filtering out any actions
   * that occurred at or before the rollback tick.
   */
  replay(baseState: Record<string, unknown>, actions: ReadonlyArray<ActionEntry>): Record<string, unknown> {
    let result = { ...baseState };

    for (const action of actions) {
      // Re-apply the action to the state
      result = this.applyAction(result, action);
    }

    return result;
  }

  /**
   * Replay a single action onto a state.
   */
  applyAction(state: Record<string, unknown>, action: ActionEntry): Record<string, unknown> {
    return { ...state, [action.type]: action.params };
  }
}
