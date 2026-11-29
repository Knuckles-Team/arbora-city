// <SPEC-GAME-NETWORKING-LATENCY-R001>

import { GameMessage } from '../types.js';

/**
 * Client-side prediction — applies client actions locally before
 * the server confirms them, providing an immediate response to input.
 */
export interface PredictedState {
  /** Snapshot of the game state at the time of prediction. */
  state: Record<string, unknown>;
  /** Tick at which the prediction was made. */
  tick: number;
  /** The action that was predicted. */
  action: ActionEntry;
}

export interface ActionEntry {
  type: string;
  tick: number;
  params: Record<string, unknown>;
}

export class ClientPredictor {
  /** History of locally predicted actions awaiting server confirmation. */
  private actionLog: ActionEntry[] = [];
  /** Current predicted state. */
  private predictedState: Record<string, unknown> = {};
  /** Current tick. */
  private currentTick = 0;

  /**
   * Apply a client action locally for immediate feedback.
   * Records the action for potential replay during reconciliation.
   */
  predict(action: ActionEntry): PredictedState {
    this.currentTick++;

    this.actionLog.push({
      ...action,
      tick: this.currentTick,
    });

    // Apply action to predicted state (caller provides the apply function)
    // For now, store a reference
    this.predictedState = { ...this.predictedState, [action.type]: action.params };

    return {
      state: { ...this.predictedState },
      tick: this.currentTick,
      action,
    };
  }

  /** Get the action log for potential replay. */
  getActionLog(): ReadonlyArray<ActionEntry> {
    return this.actionLog;
  }

  /** Get the current tick. */
  getCurrentTick(): number {
    return this.currentTick;
  }

  /** Clear the action log after reconciliation. */
  clearLog(): void {
    this.actionLog = [];
  }

  /** Get a copy of the predicted state. */
  getState(): Record<string, unknown> {
    return { ...this.predictedState };
  }
}
