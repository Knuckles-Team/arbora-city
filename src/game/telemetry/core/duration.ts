// GAME-TELEMETRY-CORE-R004 — Session duration collection

/**
 * Tracks the duration of the current game session.
 * <GAME-TELEMETRY-CORE-R004>
 */
export class SessionTimer {
  private startTime: number;
  private paused = false;
  private pauseStart: number | null = null;
  private pausedAt = 0;

  constructor() {
    this.startTime = Date.now();
  }

  /**
   * Returns the elapsed session duration in milliseconds.
   * <GAME-TELEMETRY-CORE-R004>
   */
  elapsed(): number {
    if (this.paused && this.pauseStart) {
      return this.pausedAt;
    }
    if (this.pauseStart) {
      this.pauseStart = null;
    }
    return Date.now() - this.startTime;
  }

  /**
   * Returns the elapsed session duration in seconds (rounded).
   * <GAME-TELEMETRY-CORE-R004>
   */
  elapsedSeconds(): number {
    return Math.round(this.elapsed() / 1000);
  }

  /**
   * Pauses the session timer.
   * <GAME-TELEMETRY-CORE-R004>
   */
  pause(): void {
    if (!this.paused) {
      this.pauseStart = Date.now();
      this.paused = true;
    }
  }

  /**
   * Resumes the session timer.
   * <GAME-TELEMETRY-CORE-R004>
   */
  resume(): void {
    if (this.paused && this.pauseStart) {
      this.pausedAt += Date.now() - this.pauseStart;
      this.pauseStart = null;
      this.paused = false;
    }
  }

  /**
   * Resets the session timer.
   * <GAME-TELEMETRY-CORE-R004>
   */
  reset(): void {
    this.startTime = Date.now();
    this.paused = false;
    this.pauseStart = null;
    this.pausedAt = 0;
  }

  /**
   * Formats the elapsed time as "HH:MM:SS".
   * <GAME-TELEMETRY-CORE-R004>
   */
  format(): string {
    const totalSeconds = Math.floor(this.elapsed() / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}
