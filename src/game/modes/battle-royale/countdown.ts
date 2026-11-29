// GAME-MODES-BATTLE-ROYALE-R008 — Show a zone shrink countdown on the HUD

export interface BRCountdownState {
  active: boolean;
  timeRemaining: number;
  totalDuration: number;
  nextPhase: string;
}

let countdownState: BRCountdownState = { active: false, timeRemaining: 0, totalDuration: 0, nextPhase: 'initial' };

/**
 * Show a BR countdown for zone shrink.
 * GAME-MODES-BATTLE-ROYALE-R008
 */
export function startCountdown(durationMs: number, nextPhase: string): BRCountdownState {
  countdownState = { active: true, timeRemaining: durationMs, totalDuration: durationMs, nextPhase };
  return countdownState;
}

/**
 * Update the countdown timer.
 */
export function updateCountdown(deltaMs: number): BRCountdownState {
  if (!countdownState.active) return countdownState;

  countdownState.timeRemaining = Math.max(0, countdownState.timeRemaining - deltaMs);

  if (countdownState.timeRemaining <= 0) {
    countdownState.active = false;
  }

  return countdownState;
}

/**
 * Get the current countdown display info.
 */
export function getCountdownDisplay(): BRCountdownState {
  return countdownState;
}

/**
 * Check if the countdown is active (for HUD rendering).
 */
export function isCountdownActive(): boolean {
  return countdownState.active;
}

/**
 * Get the formatted countdown time string.
 */
export function getFormattedCountdown(): string {
  const seconds = Math.ceil(countdownState.timeRemaining / 1000);
  if (countdownState.timeRemaining <= 0) return '0s';
  return `${seconds}s`;
}

/**
 * Cancel the current countdown.
 */
export function cancelCountdown(): void {
  countdownState.active = false;
  countdownState.timeRemaining = 0;
}

/**
 * Reset countdown state (for testing).
 */
export function resetCountdown(): void {
  countdownState = { active: false, timeRemaining: 0, totalDuration: 0, nextPhase: 'initial' };
}
