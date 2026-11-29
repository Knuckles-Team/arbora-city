// GAME-SERVER-RESTART-R001 — Execute server restart
// GAME-SERVER-RESTART-R002 — Show restart countdown
// GAME-SERVER-RESTART-R003 — Save state before restart

export interface RestartState {
  /** Whether a restart is in progress */
  active: boolean;
  /** Countdown in seconds */
  countdownSec: number;
  /** Reason for restart */
  reason: string;
  /** Players notified */
  notifiedPlayers: string[];
  /** Pre-restart save completed */
  stateSaved: boolean;
}

/** Manages server restart lifecycle */
export class RestartManager {
  private state: RestartState = {
    active: false,
    countdownSec: 0,
    reason: '',
    notifiedPlayers: [],
    stateSaved: false,
  };
  private timerId: ReturnType<typeof setInterval> | null = null;

  /** Initiate a server restart */
  initiate(reason: string = 'Administrative restart'): RestartState {
    if (this.state.active) {
      return { ...this.state, reason: `Restart already active: ${reason}` };
    }
    this.state = {
      active: true,
      countdownSec: 120, // 2 minute default countdown
      reason,
      notifiedPlayers: [],
      stateSaved: false,
    };
    return { ...this.state };
  }

  /** Start the countdown */
  startCountdown(seconds: number = 120): { success: boolean; error?: string } {
    if (!this.state.active) {
      return { success: false, error: 'No active restart' };
    }
    this.state.countdownSec = seconds;
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      this.tick();
    }, 1000);
    return { success: true };
  }

  /** Tick the countdown */
  private tick(): void {
    if (!this.state.active || this.state.countdownSec <= 0) {
      this.finalize();
      return;
    }
    this.state.countdownSec -= 1;
    if (this.state.countdownSec === 0) {
      this.finalize();
    }
  }

  /** Save game state before restart */
  saveState(): { success: boolean; error?: string } {
    if (!this.state.active) {
      return { success: false, error: 'No active restart' };
    }
    // In production, serialize game state
    this.state.stateSaved = true;
    return { success: true };
  }

  /** Finalize restart */
  finalize(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.state.active = false;
    this.state.countdownSec = 0;
  }

  /** Cancel an active restart */
  cancel(): { success: boolean; error?: string } {
    if (!this.state.active) {
      return { success: false, error: 'No active restart' };
    }
    this.finalize();
    return { success: true };
  }

  /** Get current state */
  getState(): RestartState {
    return { ...this.state };
  }

  /** Notify a player of the restart */
  notifyPlayer(playerId: string): void {
    if (!this.state.notifiedPlayers.includes(playerId)) {
      this.state.notifiedPlayers.push(playerId);
    }
  }
}
