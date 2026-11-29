// GAME-SERVER-RESTART-R001 — Restart execution
// GAME-SERVER-RESTART-R002 — Countdown display
// GAME-SERVER-RESTART-R003 — Pre-restart state save

export interface CountdownState {
  active: boolean;
  secondsRemaining: number;
  reason: string;
  startedAt: number;
}

/** Manages the restart countdown displayed to players */
export class RestartCountdown {
  private state: CountdownState = { active: false, secondsRemaining: 0, reason: '', startedAt: 0 };
  private timerId: ReturnType<typeof setInterval> | null = null;

  /** Start a countdown */
  start(seconds: number, reason: string): CountdownState {
    this.state = { active: true, secondsRemaining: seconds, reason, startedAt: Date.now() };
    this.timerId = setInterval(() => {
      this.state.secondsRemaining -= 1;
      if (this.state.secondsRemaining <= 0) {
        this.state.active = false;
        clearInterval(this.timerId!);
        this.timerId = null;
      }
    }, 1000);
    return { ...this.state };
  }

  /** Stop the countdown */
  stop(): void {
    this.state.active = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** Get current state */
  getState(): CountdownState { return { ...this.state }; }

  /** Is the countdown active? */
  isActive(): boolean { return this.state.active; }
}
