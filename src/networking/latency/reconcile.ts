// <SPEC-GAME-NETWORKING-LATENCY-R002>
// <SPEC-GAME-NETWORKING-LATENCY-R003>

import { ActionEntry } from './predict.js';

/**
 * State reconciliation — adjusts local prediction against the
 * authoritative server state.
 */
export interface ServerTick {
  /** The authoritative tick number from the server. */
  tick: number;
  /** The authoritative game state at this tick. */
  state: Record<string, unknown>;
}

export class StateReconciler {
  /**
   * Reconcile local state with the authoritative server state.
   *
   * Returns the reconciled state and the actions that need replaying.
   * Actions are replayed if they occurred after the tick the server
   * is authoritative for.
   */
  reconcile(
    serverTick: ServerTick,
    localActions: ActionEntry[],
  ): { reconciled: Record<string, unknown>; replayActions: ActionEntry[] } {
    // Find the server's authoritative state
    const serverState = serverTick.state;

    // Actions that happened after the server tick need to be replayed
    const replayActions = localActions.filter(
      (action) => action.tick > serverTick.tick,
    );

    return {
      reconciled: serverState,
      replayActions,
    };
  }

  /**
   * Receive a server state update.
   * Stores the tick and state for later reconciliation.
   */
  receiveServerTick(tick: number, state: Record<string, unknown>): ServerTick {
    return { tick, state };
  }
}
