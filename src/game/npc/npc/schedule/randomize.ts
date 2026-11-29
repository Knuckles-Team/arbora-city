// GAME-NPC-SCHEDULE-R006

/**
 * Randomize an NPC schedule for variety.
 * GAME-NPC-SCHEDULE-R006
 */

import type { NpcId } from '../base-types.js';
import { getSchedule, addEntry } from './define.js';

export interface ScheduleRandomizeResult {
  npcId: NpcId;
  newEntryCount: number;
  randomized: boolean;
}

export interface ScheduleTemplate {
  activity: string;
  startHour: number;
  endHour: number;
  locationX: number;
  locationY: number;
}

const activityTemplates: ScheduleTemplate[] = [
  { activity: 'work', startHour: 8, endHour: 16, locationX: 10, locationY: 10 },
  { activity: 'eat', startHour: 12, endHour: 13, locationX: 5, locationY: 5 },
  { activity: 'socialize', startHour: 18, endHour: 20, locationX: 20, locationY: 20 },
  { activity: 'rest', startHour: 22, endHour: 6, locationX: 15, locationY: 15 },
  { activity: 'exercise', startHour: 6, endHour: 7, locationX: 25, locationY: 25 },
  { activity: 'shop', startHour: 10, endHour: 11, locationX: 30, locationY: 30 },
  { activity: 'idle', startHour: 0, endHour: 23, locationX: 0, locationY: 0 },
];

/**
 * Randomize an NPC schedule for variety.
 * GAME-NPC-SCHEDULE-R006
 */
export function randomizeSchedule(
  npcId: NpcId
): ScheduleRandomizeResult {
  const schedule = getSchedule(npcId);
  if (!schedule) {
    return { npcId, newEntryCount: 0, randomized: false };
  }

  const shuffled = shuffleArray([...activityTemplates]);
  const selectedCount = Math.min(4, shuffled.length);
  let newEntryCount = 0;

  for (let i = 0; i < selectedCount; i++) {
    const template = shuffled[i];
    addEntry(npcId, {
      id: `entry-${i}`,
      timeRange: { startHour: template.startHour, endHour: template.endHour },
      activity: template.activity,
      locationX: template.locationX,
      locationY: template.locationY,
      repeat: true,
    });
    newEntryCount++;
  }

  return {
    npcId,
    newEntryCount,
    randomized: true,
  };
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
