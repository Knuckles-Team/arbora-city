// GAME-NPC-SCHEDULE-R005

/**
 * Skip a schedule if the NPC cannot reach the location.
 * GAME-NPC-SCHEDULE-R005
 */

import type { NpcId, TilePos } from '../base-types.js';
import { getSchedule } from './define.js';

export interface ScheduleSkipResult {
  npcId: NpcId;
  skippedEntry: string | null;
  reason: string;
  nextAction: string;
}

/**
 * Skip a schedule if the NPC cannot reach the location.
 * GAME-NPC-SCHEDULE-R005
 */
export function skipBrokenSchedule(
  npcId: NpcId,
  _currentLocation: TilePos,
  blockedLocations: TilePos[]
): ScheduleSkipResult {
  const schedule = getSchedule(npcId);
  if (!schedule || !schedule.active) {
    return {
      npcId,
      skippedEntry: null,
      reason: 'no_schedule',
      nextAction: 'idle',
    };
  }

  let skippedEntry: string | null = null;

  for (const entry of schedule.entries) {
    const location: TilePos = { x: entry.locationX, y: entry.locationY };
    if (isBlocked(location, blockedLocations)) {
      skippedEntry = entry.id;
      break;
    }
  }

  if (skippedEntry) {
    return {
      npcId,
      skippedEntry,
      reason: 'location_blocked',
      nextAction: 'find_alternative',
    };
  }

  return {
    npcId,
    skippedEntry: null,
    reason: 'none',
    nextAction: 'continue_schedule',
  };
}

function isBlocked(
  location: TilePos,
  blockedLocations: TilePos[]
): boolean {
  return blockedLocations.some(b => b.x === location.x && b.y === location.y);
}
