// <GAME-ANTICHEAT-BEHAVIOR-R001>
// Behavior tracking — tracks a player's actions and patterns.

import type {
  BehaviorEvent,
  BehaviorProfile,
  BehaviorThresholds,
  BehaviorFlag,
} from './types.js';
import { DEFAULT_BEHAVIOR_THRESHOLDS, DEFAULT_BEHAVIOR_CONFIG } from './types.js';

/** Maximum events to retain in a player's profile */
export const MAX_PROFILE_EVENTS = 500;

/**
 * Creates a new behavior profile for a player.
 */
export function createProfile(
  playerId: string,
  thresholds: Partial<BehaviorThresholds> = {},
): BehaviorProfile {
  const allThresholds: BehaviorThresholds = {
    ...DEFAULT_BEHAVIOR_THRESHOLDS,
    ...thresholds,
  };

  return {
    playerId,
    events: [],
    thresholds: allThresholds,
    flags: [],
    lastUpdated: Date.now(),
  };
}

/**
 * Adds a behavior event to the player's profile.
 * Maintains a rolling window of events.
 */
export function trackEvent(
  profile: BehaviorProfile,
  event: BehaviorEvent,
): BehaviorProfile {
  if (event.playerId !== profile.playerId) {
    // Guard: ensure event belongs to the profile owner
    return profile;
  }

  if (profile.events.length >= MAX_PROFILE_EVENTS) {
    profile.events.shift();
  }

  profile.events.push(event);
  profile.lastUpdated = event.timestamp;

  return profile;
}

/**
 * Records a batch of behavior events.
 */
export function trackBatch(
  profile: BehaviorProfile,
  events: BehaviorEvent[],
): BehaviorProfile {
  for (const event of events) {
    trackEvent(profile, event);
  }
  return profile;
}

/**
 * Retrieves the last N events for a player.
 */
export function getRecentEvents(
  profile: BehaviorProfile,
  count: number,
): BehaviorEvent[] {
  const events = profile.events;
  if (count >= events.length) return [...events];
  return events.slice(-count);
}

/**
 * Filters events by type.
 */
export function getEventsByType(
  profile: BehaviorProfile,
  eventType: string,
): BehaviorEvent[] {
  return profile.events.filter((e) => e.eventType === eventType);
}

/**
 * Gets the count of events of a specific type.
 */
export function getEventTypeCount(
  profile: BehaviorProfile,
  eventType: string,
): number {
  return profile.events.filter((e) => e.eventType === eventType).length;
}

/**
 * Resets a player's behavior profile.
 */
export function resetProfile(profile: BehaviorProfile): void {
  profile.events = [];
  profile.flags = [];
  profile.lastUpdated = Date.now();
}

/**
 * Adds a flag to the player's profile (after review).
 */
export function addFlag(
  profile: BehaviorProfile,
  flag: BehaviorFlag,
): BehaviorProfile {
  profile.flags.push(flag);
  return profile;
}
