// spec: GAME-ANTICHEAT-CORE-R004
// Behavior logging — logs suspicious player behavior for review.

import type { BehaviorLogEntry, SuspiciousBehavior } from './types.js';

/** Maximum number of log entries to retain in memory per player */
export const MAX_LOG_ENTRIES_PER_PLAYER = 500;

export interface BehaviorLogger {
  logs: BehaviorLogEntry[];
  playerId: string;
}

/**
 * Creates a new behavior logger for a player.
 */
export function createLogger(playerId: string): BehaviorLogger {
  return { logs: [], playerId };
}

/**
 * Logs a suspicious behavior event.
 * Returns the logger with the new log entry appended.
 */
export function logBehavior(
  logger: BehaviorLogger,
  behavior: SuspiciousBehavior,
): BehaviorLogger {
  const entry: BehaviorLogEntry = {
    playerId: behavior.playerId,
    eventType: behavior.behaviorType,
    details: behavior.evidence,
    timestamp: behavior.timestamp,
  };

  // Enforce maximum log entries
  if (logger.logs.length >= MAX_LOG_ENTRIES_PER_PLAYER) {
    logger.logs.shift();
  }

  logger.logs.push(entry);
  return logger;
}

/**
 * Retrieves all log entries for a logger.
 */
export function getLogEntries(logger: BehaviorLogger): BehaviorLogEntry[] {
  return [...logger.logs];
}

/**
 * Retrieves log entries filtered by event type.
 */
export function getEntriesByType(
  logger: BehaviorLogger,
  eventType: string,
): BehaviorLogEntry[] {
  return logger.logs.filter((entry) => entry.eventType === eventType);
}
