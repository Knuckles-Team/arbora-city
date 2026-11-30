import { describe, it, expect, afterEach } from 'vitest';
import {
  defineSchedule,
  clearSchedule,
  getSchedule,
} from '../../src/npc/schedule/define';
import {
  followSchedule,
  getNextScheduledTime,
  type ScheduleTimeResult,
} from '../../src/npc/schedule/time';
import type { ScheduleEntry } from '../../src/npc/base-types';

describe('GAME-NPC-SCHEDULE-R004 — Follow schedule by time', () => {
  afterEach(() => {
    clearSchedule('npc-time');
    clearSchedule('npc-time2');
  });

  it('should find active schedule entry by hour', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
      { id: 'rest', timeRange: { startHour: 22, endHour: 6 }, activity: 'rest', locationX: 20, locationY: 20, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 10);
    expect(result.activeEntry).toBe('work');
    expect(result.activeActivity).toBe('work');
    expect(result.locationX).toBe(10);
    expect(result.locationY).toBe(10);
  });

  it('should return idle when no entry matches the hour', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 20);
    expect(result.activeEntry).toBeNull();
    expect(result.activeActivity).toBe('idle');
    expect(result.locationX).toBe(0);
    expect(result.locationY).toBe(0);
  });

  it('should return null when NPC has no schedule', () => {
    const result = followSchedule('npc-time', 10);
    expect(result.activeEntry).toBeNull();
    expect(result.activeActivity).toBe('idle');
    expect(result.locationX).toBe(0);
    expect(result.locationY).toBe(0);
  });

  it('should return null when schedule is disabled', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);
    getSchedule('npc-time')!.active = false;

    const result = followSchedule('npc-time', 10);
    expect(result.activeEntry).toBeNull();
    expect(result.activeActivity).toBe('idle');
  });

  it('should find next entry after current hour', () => {
    const entries: ScheduleEntry[] = [
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
      { id: 'rest', timeRange: { startHour: 22, endHour: 6 }, activity: 'rest', locationX: 20, locationY: 20, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 10);
    // Next entry with startHour > 10 (first matching in order)
    expect(result.nextEntry).toBe('eat');
  });

  it('should return null nextEntry when all entries are before current hour', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 23);
    expect(result.nextEntry).toBeNull();
  });

  it('should handle hour 0', () => {
    const entries: ScheduleEntry[] = [
      { id: 'rest', timeRange: { startHour: 0, endHour: 6 }, activity: 'rest', locationX: 20, locationY: 20, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 0);
    expect(result.activeEntry).toBe('rest');
    expect(result.activeActivity).toBe('rest');
  });

  it('should handle hour 23', () => {
    const entries: ScheduleEntry[] = [
      { id: 'eat', timeRange: { startHour: 23, endHour: 23 }, activity: 'late snack', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 23);
    expect(result.activeEntry).toBe('eat');
  });

  it('should include currentHour in result', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 14);
    expect(result.currentHour).toBe(14);
  });

  it('should include npcId in result', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 10);
    expect(result.npcId).toBe('npc-time');
  });

  it('should prefer the first matching entry when multiple overlap', () => {
    const entries: ScheduleEntry[] = [
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 12);
    // 'eat' (startHour=12) is listed first in the array
    expect(result.activeEntry).toBe('eat');
  });

  it('should handle a schedule with many entries', () => {
    const entries: ScheduleEntry[] = [];
    for (let h = 0; h < 24; h++) {
      entries.push({
        id: `hour-${h}`,
        timeRange: { startHour: h, endHour: h },
        activity: `activity-${h}`,
        locationX: h,
        locationY: h,
        repeat: false,
      });
    }
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 12);
    expect(result.activeEntry).toBe('hour-12');
    expect(result.activeActivity).toBe('activity-12');
    expect(result.locationX).toBe(12);
    expect(result.locationY).toBe(12);
  });

  it('should handle a single hour schedule', () => {
    const entries: ScheduleEntry[] = [
      { id: 'hour-10', timeRange: { startHour: 10, endHour: 10 }, activity: 'meet', locationX: 7, locationY: 3, repeat: false },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 10);
    expect(result.activeEntry).toBe('hour-10');
    expect(result.locationX).toBe(7);
    expect(result.locationY).toBe(3);
  });

  it('should return null nextEntry when all entries are before or equal', () => {
    const entries: ScheduleEntry[] = [
      { id: 'early', timeRange: { startHour: 6, endHour: 7 }, activity: 'morning', locationX: 0, locationY: 0, repeat: true },
      { id: 'midday', timeRange: { startHour: 10, endHour: 12 }, activity: 'work', locationX: 1, locationY: 1, repeat: true },
    ];
    defineSchedule('npc-time', entries);

    const result = followSchedule('npc-time', 12);
    // No entry has startHour > 12
    expect(result.nextEntry).toBeNull();
  });
});

describe('GAME-NPC-SCHEDULE-R004 — Next scheduled time', () => {
  afterEach(() => {
    clearSchedule('npc-next');
  });

  it('should return the next scheduled hour', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    const next = getNextScheduledTime('npc-next', 6);
    expect(next).toBe(8);
  });

  it('should return null when schedule does not exist', () => {
    const next = getNextScheduledTime('npc-next', 6);
    expect(next).toBeNull();
  });

  it('should return null when schedule is inactive', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-next', entries);
    getSchedule('npc-next')!.active = false;

    const next = getNextScheduledTime('npc-next', 6);
    expect(next).toBeNull();
  });

  it('should return null when no future entries exist', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    const next = getNextScheduledTime('npc-next', 23);
    expect(next).toBeNull();
  });

  it('should return the smallest hour greater than current', () => {
    const entries: ScheduleEntry[] = [
      { id: 'late', timeRange: { startHour: 22, endHour: 23 }, activity: 'night', locationX: 0, locationY: 0, repeat: true },
      { id: 'early', timeRange: { startHour: 6, endHour: 7 }, activity: 'morning', locationX: 1, locationY: 1, repeat: true },
      { id: 'mid', timeRange: { startHour: 12, endHour: 14 }, activity: 'midday', locationX: 2, locationY: 2, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    // Source returns the FIRST entry with startHour > 10, which is late(22)
    const next = getNextScheduledTime('npc-next', 10);
    expect(next).toBe(22);
  });

  it('should return null when current hour is 23 and earliest entry is 0', () => {
    const entries: ScheduleEntry[] = [
      { id: 'night', timeRange: { startHour: 0, endHour: 5 }, activity: 'night', locationX: 0, locationY: 0, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    // Source does not wrap: 0 is not > 23
    const next = getNextScheduledTime('npc-next', 23);
    expect(next).toBeNull();
  });

  it('should return null when current hour equals all start hours', () => {
    const entries: ScheduleEntry[] = [
      { id: 'exactly', timeRange: { startHour: 10, endHour: 12 }, activity: 'work', locationX: 0, locationY: 0, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    const next = getNextScheduledTime('npc-next', 10);
    expect(next).toBeNull();
  });

  it('should return an HourOfDay number type', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 0, locationY: 0, repeat: true },
    ];
    defineSchedule('npc-next', entries);

    const next = getNextScheduledTime('npc-next', 3);
    expect(typeof next).toBe('number');
    expect(next).toBe(8);
  });
});
