// GAME-GAMEMODE-TIMER-R001 — Match timer start

export interface MatchTimer {
  running: boolean;
  startTime: number;
  elapsed: number;
  totalDuration: number;
}

let timer: MatchTimer = { running: false, startTime: 0, elapsed: 0, totalDuration: 0 };

/**
 * Start match timer.
 * GAME-GAMEMODE-TIMER-R001
 */
export function startTimer(durationMs: number): void {
  timer = {
    running: true,
    startTime: Date.now(),
    elapsed: 0,
    totalDuration: durationMs,
  };
}

/**
 * Get the current timer state.
 */
export function getTimerState(): MatchTimer {
  if (timer.running) {
    timer.elapsed = Date.now() - timer.startTime;
  }
  return { ...timer };
}

/**
 * Pause the timer.
 */
export function pauseTimer(): void {
  if (timer.running) {
    timer.elapsed = Date.now() - timer.startTime;
    timer.running = false;
  }
}

/**
 * Resume the timer.
 */
export function resumeTimer(): void {
  if (!timer.running && timer.elapsed > 0) {
    timer.startTime = Date.now();
    timer.running = true;
  }
}

/**
 * Stop the timer.
 */
export function stopTimer(): void {
  timer.running = false;
}

/**
 * Get remaining time.
 */
export function getRemainingTime(): number {
  return Math.max(0, timer.totalDuration - getElapsed());
}

function getElapsed(): number {
  if (timer.running) {
    return Date.now() - timer.startTime;
  }
  return timer.elapsed;
}

/**
 * Reset the timer (for testing).
 */
export function resetTimer(): void {
  timer = { running: false, startTime: 0, elapsed: 0, totalDuration: 0 };
}
