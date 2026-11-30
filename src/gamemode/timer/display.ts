// GAME-GAMEMODE-TIMER-R002 — Update timer display on the HUD

import { getTimerState } from './start.ts';

export interface TimerDisplay {
  text: string;
  seconds: number;
  minutes: number;
  isWarning: boolean;
}

/**
 * Update timer display.
 * GAME-GAMEMODE-TIMER-R002
 */
export function getTimerDisplay(): TimerDisplay {
  const state = getTimerState();
  const remaining = state.totalDuration - state.elapsed;
  const seconds = Math.max(0, Math.floor(remaining / 1000));
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  const isWarning = seconds <= 30 && state.running;

  return {
    text: `${minutes}:${secs.toString().padStart(2, '0')}`,
    seconds,
    minutes,
    isWarning,
  };
}

/**
 * Get the raw seconds remaining.
 */
export function getRemainingSeconds(): number {
  const state = getTimerState();
  return Math.max(0, Math.floor((state.totalDuration - state.elapsed) / 1000));
}

/**
 * Check if the timer should flash (warning).
 */
export function shouldFlash(): boolean {
  return getRemainingSeconds() <= 10 && getTimerState().running;
}
