// GAME-ITEMS-CONSUMABLES-R003 — Track buff duration over time
// spec: GAME-ITEMS-CONSUMABLES-R003

import { type BuffState } from './use.js';

export interface DurationTickResult {
  buffId: string;
  durationRemaining: number;
  expired: boolean;
  expiredBuffs: BuffState[];
}

/**
 * Advance buff durations by a tick amount.
 * Buffs that reach 0 or below are flagged as expired.
 */
export function tickDurations(
  buffs: Map<string, BuffState>,
  tickMs: number,
): DurationTickResult {
  const tickSeconds = tickMs / 1000;
  const expiredBuffs: BuffState[] = [];

  for (const buff of buffs.values()) {
    buff.durationRemaining -= tickSeconds;
    if (buff.durationRemaining <= 0) {
      buff.durationRemaining = 0;
      expiredBuffs.push(buff);
    }
  }

  // Find a representative buff for the return value
  const firstBuff = buffs.values().next().value;
  return {
    buffId: firstBuff?.effectId ?? '',
    durationRemaining: firstBuff?.durationRemaining ?? 0,
    expired: expiredBuffs.length > 0,
    expiredBuffs,
  };
}

/** Get the longest remaining duration among all active buffs. */
export function getLongestDuration(buffs: Map<string, BuffState>): number {
  let max = 0;
  for (const buff of buffs.values()) {
    if (buff.durationRemaining > max) {
      max = buff.durationRemaining;
    }
  }
  return max;
}

/** Get the shortest remaining duration among all active buffs. */
export function getShortestDuration(buffs: Map<string, BuffState>): number {
  let min = Infinity;
  for (const buff of buffs.values()) {
    if (buff.durationRemaining < min) {
      min = buff.durationRemaining;
    }
  }
  return min === Infinity ? 0 : min;
}

/** Check if any buff will expire within the given threshold. */
export function expiringSoon(buffs: Map<string, BuffState>, thresholdSeconds: number): boolean {
  for (const buff of buffs.values()) {
    if (buff.durationRemaining > 0 && buff.durationRemaining <= thresholdSeconds) {
      return true;
    }
  }
  return false;
}
