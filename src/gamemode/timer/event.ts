// GAME-GAMEMODE-TIMER-R003 — Trigger an event when time reaches a threshold

export interface TimeThreshold {
  thresholdMs: number;
  triggered: boolean;
  event: string;
}

const thresholds: TimeThreshold[] = [];

/**
 * Register a time-based event.
 */
export function registerThreshold(event: string, thresholdMs: number): void {
  thresholds.push({ thresholdMs, triggered: false, event });
}

/**
 * Trigger time event.
 * GAME-GAMEMODE-TIMER-R003
 */
export function checkThresholds(elapsedMs: number): string[] {
  const fired: string[] = [];
  for (const t of thresholds) {
    if (!t.triggered && elapsedMs >= t.thresholdMs) {
      t.triggered = true;
      fired.push(t.event);
    }
  }
  return fired;
}

/**
 * Check if a specific threshold has been triggered.
 */
export function isTriggered(event: string): boolean {
  return thresholds.find(t => t.event === event)?.triggered ?? false;
}

/**
 * Clear all thresholds (for testing).
 */
export function clearThresholds(): void {
  thresholds.length = 0;
}
