// GAME-NPC-SCHEDULE-R002

/**
 * Assign a work location to an NPC schedule.
 * GAME-NPC-SCHEDULE-R002
 */

import type { NpcId, ScheduleEntry, TilePos } from '../base-types.js';
import { getSchedule } from './define.js';

export interface WorkLocation {
  npcId: NpcId;
  location: TilePos;
  scheduleEntryId: string;
  assigned: boolean;
}

const workLocations = new Map<NpcId, WorkLocation>();

/**
 * Assign a work location to an NPC schedule.
 * GAME-NPC-SCHEDULE-R002
 */
export function assignWorkLocation(
  npcId: NpcId,
  location: TilePos,
  scheduleEntryId: string
): WorkLocation {
  const locationData: WorkLocation = {
    npcId,
    location: { ...location },
    scheduleEntryId,
    assigned: true,
  };
  workLocations.set(npcId, locationData);

  // Also add to schedule entries if not present
  const schedule = getSchedule(npcId);
  if (schedule) {
    const existing = schedule.entries.find(e => e.id === scheduleEntryId);
    if (existing) {
      existing.locationX = location.x;
      existing.locationY = location.y;
    }
  }

  return locationData;
}

export function getWorkLocation(npcId: NpcId): WorkLocation | undefined {
  return workLocations.get(npcId);
}

export function removeWorkLocation(npcId: NpcId): void {
  workLocations.delete(npcId);
}

export function getAllWorkLocations(): Map<NpcId, WorkLocation> {
  return new Map(workLocations);
}

/**
 * Clear all work locations (for testing isolation).
 */
export function clearAllWorkLocations(): void {
  workLocations.clear();
}
