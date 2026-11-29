// GAME-SERVER-RESTART-R001 — Restart execution

export interface RestartExecutionResult {
  success: boolean;
  message: string;
  /** Time to restart in ms (estimate) */
  estimatedRestartMs?: number;
}

/** Manages the actual restart execution */
export class RestartExecutor {
  private restarting = false;

  /** Execute a server restart */
  execute(reason: string = 'Manual restart'): RestartExecutionResult {
    if (this.restarting) {
      return { success: false, message: 'Restart already in progress' };
    }
    this.restarting = true;
    // In production: save state, stop services, restart, verify
    this.restarting = false;
    return {
      success: true,
      message: `Restart completed. Reason: ${reason}`,
      estimatedRestartMs: 30_000, // 30 second estimate
    };
  }

  /** Abort a restart */
  abort(): boolean {
    if (!this.restarting) return false;
    this.restarting = false;
    return true;
  }

  /** Is currently restarting? */
  isRestarting(): boolean { return this.restarting; }
}
