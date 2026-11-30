// GAME-NPC-SCHEDULE-R003

/**
 * Move an NPC to their scheduled location.
 * GAME-NPC-SCHEDULE-R003
 */

import type { NpcId, TilePos } from '../base-types.js';
import { getWorkLocation } from './work.js';
import { getSchedule } from './define.js';

export interface NavigateResult {
  npcId: NpcId;
  destination: TilePos;
  navigated: boolean;
  reason: string;
}

/**
 * Move an NPC to their scheduled location.
 * GAME-NPC-SCHEDULE-R003
 */
export function navigateToSchedule(
  npcId: NpcId
): NavigateResult {
  const location = getWorkLocation(npcId);
  if (!location || !location.assigned) {
    return {
      npcId,
      destination: { x: 0, y: 0 },
      navigated: false,
      reason: 'no_work_location',
    };
  }

  return {
    npcId,
    destination: { ...location.location },
    navigated: true,
    reason: 'scheduled_location',
  };
}

export function navigateToTimeSlot(
  npcId: NpcId,
  currentHour: number
): NavigateResult {
  const schedule = getSchedule(npcId);
  if (!schedule || !schedule.active) {
    return {
      npcId,
      destination: { x: 0, y: 0 },
      navigated: false,
      reason: 'no_active_schedule',
    };
  }

  const entry = schedule.entries.find(e => {
    // Handle time ranges that cross midnight (e.g., 22:00 to 06:00)
    if (e.timeRange.startHour <= e.timeRange.endHour) {
      return currentHour >= e.timeRange.startHour &&
             currentHour <= e.timeRange.endHour;
    }
    return currentHour >= e.timeRange.startHour ||
           currentHour <= e.timeRange.endHour;
  });

  if (!entry) {
    return {
      npcId,
      destination: { x: 0, y: 0 },
      navigated: false,
      reason: 'no_time_slot',
    };
  }

  return {
    npcId,
    destination: { x: entry.locationX, y: entry.locationY },
    navigated: true,
    reason: 'scheduled_time_slot',
  };
}
