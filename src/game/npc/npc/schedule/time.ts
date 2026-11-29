// GAME-NPC-SCHEDULE-R004

/**
 * Follow the NPC schedule based on time of day.
 * GAME-NPC-SCHEDULE-R004
 */

import type { NpcId, HourOfDay } from '../base-types.js';
import { getSchedule } from './define.js';

export interface ScheduleTimeResult {
  npcId: NpcId;
  currentHour: HourOfDay;
  activeEntry: string | null;
  activeActivity: string;
  locationX: number;
  locationY: number;
  nextEntry: string | null;
}

/**
 * Follow the NPC schedule based on time of day.
 * GAME-NPC-SCHEDULE-R004
 */
export function followSchedule(
  npcId: NpcId,
  currentHour: HourOfDay
): ScheduleTimeResult {
  const schedule = getSchedule(npcId);
  if (!schedule || !schedule.active) {
    return {
      npcId,
      currentHour,
      activeEntry: null,
      activeActivity: 'idle',
      locationX: 0,
      locationY: 0,
      nextEntry: null,
    };
  }

  // Find active entry
  let activeEntry: string | null = null;
  let activeActivity = 'idle';
  let locationX = 0;
  let locationY = 0;

  for (const entry of schedule.entries) {
    if (currentHour >= entry.timeRange.startHour &&
        currentHour <= entry.timeRange.endHour) {
      activeEntry = entry.id;
      activeActivity = entry.activity;
      locationX = entry.locationX;
      locationY = entry.locationY;
      break;
    }
  }

  // Find next entry
  let nextEntry: string | null = null;
  for (const entry of schedule.entries) {
    if (entry.timeRange.startHour > currentHour) {
      nextEntry = entry.id;
      break;
    }
  }

  return {
    npcId,
    currentHour,
    activeEntry,
    activeActivity,
    locationX,
    locationY,
    nextEntry,
  };
}

export function getNextScheduledTime(
  npcId: NpcId,
  currentHour: HourOfDay
): HourOfDay | null {
  const schedule = getSchedule(npcId);
  if (!schedule || !schedule.active) return null;

  for (const entry of schedule.entries) {
    if (entry.timeRange.startHour > currentHour) {
      return entry.timeRange.startHour;
    }
  }

  return null;
}
