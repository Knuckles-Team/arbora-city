// <GAME-ANTICHEAT-BEHAVIOR-R003>
// Suspicious flag — flags a player for suspicious behavior.

import type {
  BehaviorProfile,
  BehaviorFlag,
  BehaviorCheckResult,
} from './types.js';
import { DEFAULT_BEHAVIOR_CONFIG } from './types.js';

/**
 * Flags a player based on exceeded thresholds.
 * Returns the flags that were created.
 */
export function flagSuspiciousBehavior(
  profile: BehaviorProfile,
  results: BehaviorCheckResult[],
  config: Partial<{ flagCooldownMs: number }> = {},
): BehaviorFlag[] {
  const cooldownMs = config.flagCooldownMs ?? DEFAULT_BEHAVIOR_CONFIG.flagCooldownMs;
  const now = Date.now();
  const flags: BehaviorFlag[] = [];

  for (const result of results) {
    if (!result.exceeded) continue;

    // Check cooldown — don't flag the same type too frequently
    const existingFlag = profile.flags.find(
      (f) => f.flagType === result.thresholdName && !f.resolved,
    );

    if (existingFlag && (now - existingFlag.timestamp) < cooldownMs) {
      continue;
    }

    const severity = determineSeverity(result);

    const flag: BehaviorFlag = {
      playerId: profile.playerId,
      flagType: result.thresholdName,
      severity,
      evidence: `${result.thresholdName}: ${result.currentValue} exceeds ${result.thresholdValue}`,
      timestamp: now,
      resolved: false,
    };

    profile.flags.push(flag);
    flags.push(flag);
  }

  return flags;
}

/**
 * Determines the severity of a flag based on how much the threshold is exceeded.
 */
export function determineSeverity(
  result: BehaviorCheckResult,
): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  const ratio = result.currentValue / result.thresholdValue;

  if (ratio >= 3) return 'CRITICAL';
  if (ratio >= 2) return 'HIGH';
  if (ratio >= 1.5) return 'MEDIUM';
  return 'LOW';
}

/**
 * Flags a player based on a specific behavior event.
 */
export function flagFromEvent(
  profile: BehaviorProfile,
  flagType: string,
  evidence: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW',
): BehaviorFlag {
  const flag: BehaviorFlag = {
    playerId: profile.playerId,
    flagType,
    severity,
    evidence,
    timestamp: Date.now(),
    resolved: false,
  };

  profile.flags.push(flag);
  return flag;
}

/**
 * Resolves a flag for a player.
 */
export function resolveFlag(
  profile: BehaviorProfile,
  flagType: string,
): boolean {
  const flag = profile.flags.find(
    (f) => f.flagType === flagType && !f.resolved,
  );

  if (flag) {
    flag.resolved = true;
    return true;
  }

  return false;
}

/**
 * Gets all unresolved flags for a player.
 */
export function getActiveFlags(profile: BehaviorProfile): BehaviorFlag[] {
  return profile.flags.filter((f) => !f.resolved);
}

/**
 * Gets the count of active flags by severity.
 */
export function getFlagCountsBySeverity(
  profile: BehaviorProfile,
): Record<string, number> {
  const active = getActiveFlags(profile);
  const counts: Record<string, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };

  for (const flag of active) {
    counts[flag.severity] = (counts[flag.severity] ?? 0) + 1;
  }

  return counts;
}
