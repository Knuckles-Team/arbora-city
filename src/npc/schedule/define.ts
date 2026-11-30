// GAME-NPC-SCHEDULE-R001

/**
 * Schedule definition for NPCs.
 * GAME-NPC-SCHEDULE-R001
 */

import type { NpcId, ScheduleEntry } from '../base-types.js';

export interface NpcSchedule {
  npcId: NpcId;
  entries: ScheduleEntry[];
  active: boolean;
  created: number;
}

const schedules = new Map<NpcId, NpcSchedule>();

/**
 * Define an NPC schedule with time blocks and locations.
 * GAME-NPC-SCHEDULE-R001
 */
export function defineSchedule(
  npcId: NpcId,
  entries: ScheduleEntry[]
): NpcSchedule {
  const schedule: NpcSchedule = {
    npcId,
    entries,
    active: true,
    created: Date.now(),
  };
  schedules.set(npcId, schedule);
  return schedule;
}

export function getSchedule(npcId: NpcId): NpcSchedule | undefined {
  return schedules.get(npcId);
}

export function getAllSchedules(): NpcSchedule[] {
  return Array.from(schedules.values());
}

export function disableSchedule(npcId: NpcId): boolean {
  const schedule = schedules.get(npcId);
  if (schedule) {
    schedule.active = false;
    return true;
  }
  return false;
}

export function addEntry(npcId: NpcId, entry: ScheduleEntry): void {
  const schedule = schedules.get(npcId);
  if (schedule) {
    schedule.entries.push(entry);
  }
}

export function clearSchedule(npcId: NpcId): boolean {
  return schedules.delete(npcId);
}

/**
 * Clear all schedules (for testing isolation).
 */
export function clearAllSchedules(): void {
  schedules.clear();
}
