// GAME-CITY-POWER-R004

import { type PowerSource } from './generate.js';

/**
 * Restore power after a blackout.
 * Restores efficiency and output of affected power sources.
 * @param sources - All power sources.
 * @param progress - Restore progress 0..1.
 * @param ticks - Ticks elapsed since blackout.
 * @returns true if restoration is complete.
 */
export function restorePower(
  sources: PowerSource[],
  progress: number,
  ticks: number = 1,
): boolean {
  let allRestored = true;

  for (const source of sources) {
    if (source.efficiency < 1.0) {
      // Restore efficiency gradually
      const restoreRate = 0.02;
      source.efficiency = Math.min(1.0, source.efficiency + restoreRate * ticks * progress);
      source.currentOutput = source.maxOutput * source.efficiency;
      allRestored = false;
    }
  }

  if (allRestored) {
    // All sources at full efficiency
    for (const source of sources) {
      source.efficiency = 1.0;
      source.currentOutput = source.maxOutput;
    }
  }

  return allRestored;
}

/**
 * Restore a single power source to full capacity.
 * @param source - The source to restore.
 */
export function restoreSource(source: PowerSource): void {
  source.efficiency = 1.0;
  source.currentOutput = source.maxOutput;
  source.online = true;
}

/**
 * Calculate the overall restoration progress.
 * @param sources - All power sources.
 * @returns Average efficiency across all sources (0..1).
 */
export function getRestorationProgress(sources: PowerSource[]): number {
  if (sources.length === 0) return 0;
  return sources.reduce((sum, s) => sum + s.efficiency, 0) / sources.length;
}

/**
 * Bring an offline source back online.
 * @param source - The source to bring online.
 * @param rampTime - Ticks to ramp up to full output.
 * @param currentTick - Current tick count.
 */
export function bringOnline(source: PowerSource, rampTime: number, currentTick: number): void {
  source.online = true;

  // Simulate ramp-up: output increases over time
  const rampProgress = Math.min(1, currentTick / rampTime);
  source.efficiency = rampProgress;
  source.currentOutput = source.maxOutput * rampProgress;
}
