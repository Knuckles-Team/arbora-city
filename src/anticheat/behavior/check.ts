// <GAME-ANTICHEAT-BEHAVIOR-R002>
// Threshold check — checks if behavior exceeds defined thresholds.

import type { BehaviorProfile, BehaviorCheckResult } from './types.js';
import { DEFAULT_BEHAVIOR_THRESHOLDS } from './types.js';

/** Minimum events needed before threshold checking is meaningful */
export const MIN_EVENTS_FOR_CHECK = 5;

/**
 * Checks if a player's behavior exceeds defined thresholds.
 * Analyzes various behavior patterns against configured limits.
 */
export function checkThresholds(
  profile: BehaviorProfile,
): BehaviorCheckResult[] {
  const results: BehaviorCheckResult[] = [];

  if (profile.events.length < MIN_EVENTS_FOR_CHECK) {
    return results;
  }

  const checks = [
    checkAimAccuracy(profile),
    checkCombatFrequency(profile),
    checkPositionStability(profile),
    checkInputConsistency(profile),
  ];

  for (const result of checks) {
    if (result) results.push(result);
  }

  return results;
}

/**
 * Checks aim accuracy against threshold.
 */
function checkAimAccuracy(
  profile: BehaviorProfile,
): BehaviorCheckResult | null {
  const combatEvents = profile.events.filter((e) => e.eventType === 'combat');
  if (combatEvents.length < 2) return null;

  // Analyze aim delta from combat events (simplified)
  let totalDelta = 0;
  for (const event of combatEvents) {
    const delta = (event.details['aimDelta'] as number) ?? 0;
    totalDelta += Math.abs(delta);
  }

  const avgDelta = totalDelta / combatEvents.length;
  const threshold = profile.thresholds.maxAimDeltaPerTick;

  if (avgDelta > threshold) {
    return {
      exceeded: true,
      thresholdName: 'aim_accuracy',
      currentValue: Math.round(avgDelta * 100) / 100,
      thresholdValue: threshold,
      playerId: profile.playerId,
    };
  }

  return null;
}

/**
 * Checks combat frequency against threshold.
 */
function checkCombatFrequency(
  profile: BehaviorProfile,
): BehaviorCheckResult | null {
  const combatEvents = profile.events.filter((e) => e.eventType === 'combat');
  if (combatEvents.length < 2) return null;

  // Calculate events per minute
  const firstTime = combatEvents[0].timestamp;
  const lastTime = combatEvents[combatEvents.length - 1].timestamp;
  const durationMinutes = Math.max((lastTime - firstTime) / 60000, 0.001);
  const rate = combatEvents.length / durationMinutes;

  const threshold = profile.thresholds.maxCombatEventsPerMinute;

  if (rate > threshold) {
    return {
      exceeded: true,
      thresholdName: 'combat_frequency',
      currentValue: Math.round(rate * 100) / 100,
      thresholdValue: threshold,
      playerId: profile.playerId,
    };
  }

  return null;
}

/**
 * Checks position stability against threshold.
 */
function checkPositionStability(
  profile: BehaviorProfile,
): BehaviorCheckResult | null {
  const positionEvents = profile.events.filter((e) => e.eventType === 'position');
  if (positionEvents.length < 2) return null;

  // Count position changes per minute
  const firstTime = positionEvents[0].timestamp;
  const lastTime = positionEvents[positionEvents.length - 1].timestamp;
  const durationMinutes = Math.max((lastTime - firstTime) / 60000, 0.001);
  const rate = positionEvents.length / durationMinutes;

  const threshold = profile.thresholds.maxPositionJumpsPerMinute;

  if (rate > threshold) {
    return {
      exceeded: true,
      thresholdName: 'position_stability',
      currentValue: Math.round(rate * 100) / 100,
      thresholdValue: threshold,
      playerId: profile.playerId,
    };
  }

  return null;
}

/**
 * Checks input consistency against threshold.
 */
function checkInputConsistency(
  profile: BehaviorProfile,
): BehaviorCheckResult | null {
  const inputEvents = profile.events.filter((e) => e.eventType === 'input');
  if (inputEvents.length < 2) return null;

  // Check input rate
  const firstTime = inputEvents[0].timestamp;
  const lastTime = inputEvents[inputEvents.length - 1].timestamp;
  const durationSeconds = Math.max((lastTime - firstTime) / 1000, 0.001);
  const rate = inputEvents.length / durationSeconds;

  const threshold = profile.thresholds.maxInputRate;

  if (rate > threshold) {
    return {
      exceeded: true,
      thresholdName: 'input_rate',
      currentValue: Math.round(rate * 100) / 100,
      thresholdValue: threshold,
      playerId: profile.playerId,
    };
  }

  return null;
}

/**
 * Checks all threshold values and returns whether any are exceeded.
 */
export function anyThresholdExceeded(
  profile: BehaviorProfile,
): boolean {
  return checkThresholds(profile).length > 0;
}
