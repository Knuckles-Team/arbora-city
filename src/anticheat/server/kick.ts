// <GAME-ANTICHEAT-SERVER-R004>
// Kick — kicks a client with invalid state.

import type { KickResult } from './types.js';

/** Maximum position drift before auto-kick (world units) */
export const KICK_POSITION_DRIFT_THRESHOLD = 100;
/** Maximum tick drift before auto-kick */
export const KICK_TICK_DRIFT_THRESHOLD = 30;
/** Minimum severity for auto-kick on anti-cheat violations */
export const KICK_SEVERITY_MIN = 'HIGH';

export interface KickReason {
  reason: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

/**
 * Determines if a player should be kicked based on violation severity.
 */
export function shouldKick(severity: string): boolean {
  const order: Array<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'> = [
    'LOW',
    'MEDIUM',
    'HIGH',
    'CRITICAL',
  ];
  const idx = order.indexOf(severity as typeof order[number]);
  return idx >= order.indexOf(KICK_SEVERITY_MIN);
}

/**
 * Kicks a client with invalid state.
 * Returns a kick result indicating whether the client was kicked.
 */
export function kickPlayer(
  playerId: string,
  reason: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'HIGH',
): KickResult {
  if (!shouldKick(severity)) {
    return { kicked: false, playerId, reason: '' };
  }

  return {
    kicked: true,
    playerId,
    reason,
  };
}

/**
 * Kicks based on position drift.
 */
export function kickOnPositionDrift(
  playerId: string,
  drift: number,
): KickResult {
  if (drift > KICK_POSITION_DRIFT_THRESHOLD) {
    return {
      kicked: true,
      playerId,
      reason: `Position drift ${drift} exceeds threshold ${KICK_POSITION_DRIFT_THRESHOLD}`,
    };
  }
  return { kicked: false, playerId, reason: '' };
}

/**
 * Kicks based on tick drift.
 */
export function kickOnTickDrift(
  playerId: string,
  tickDrift: number,
): KickResult {
  if (tickDrift > KICK_TICK_DRIFT_THRESHOLD) {
    return {
      kicked: true,
      playerId,
      reason: `Tick drift ${tickDrift} exceeds threshold ${KICK_TICK_DRIFT_THRESHOLD}`,
    };
  }
  return { kicked: false, playerId, reason: '' };
}

/**
 * Kicks based on multiple violation reasons.
 * Returns the most severe kick result.
 */
export function kickOnMultipleViolations(
  playerId: string,
  reasons: KickReason[],
): KickResult {
  if (reasons.length === 0) {
    return { kicked: false, playerId, reason: '' };
  }

  // Find the highest severity reason
  const severityOrder: Map<string, number> = new Map([
    ['LOW', 0],
    ['MEDIUM', 1],
    ['HIGH', 2],
    ['CRITICAL', 3],
  ]);

  let bestReason: KickReason | null = null;
  let bestSeverity = -1;

  for (const r of reasons) {
    const s = severityOrder.get(r.severity) ?? 0;
    if (s > bestSeverity) {
      bestSeverity = s;
      bestReason = r;
    }
  }

  if (!bestReason) {
    return { kicked: false, playerId, reason: '' };
  }

  return {
    kicked: shouldKick(bestReason.severity),
    playerId,
    reason: bestReason.reason,
  };
}
