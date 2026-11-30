import { describe, it, expect, afterEach } from 'vitest';
import {
  defineSchedule,
  clearSchedule,
  clearAllSchedules,
  getSchedule,
  addEntry,
} from '../../src/npc/schedule/define';
import {
  assignWorkLocation,
  removeWorkLocation,
  clearAllWorkLocations,
} from '../../src/npc/schedule/work';
import {
  navigateToSchedule,
  navigateToTimeSlot,
  type NavigateResult,
} from '../../src/npc/schedule/navigate';
import type { ScheduleEntry } from '../../src/npc/base-types';

describe('GAME-NPC-SCHEDULE-R003 — Navigate to schedule location', () => {
  afterEach(() => {
    clearSchedule('npc-navigate');
    removeWorkLocation('npc-navigate');
    clearAllSchedules();
    clearAllWorkLocations();
  });

  it('should navigate to the work location', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 15, locationY: 25, repeat: true },
    ];
    defineSchedule('npc-navigate', entries);
    assignWorkLocation('npc-navigate', { x: 15, y: 25 }, 'work');

    const result = navigateToSchedule('npc-navigate');

    expect(result.npcId).toBe('npc-navigate');
    expect(result.destination.x).toBe(15);
    expect(result.destination.y).toBe(25);
    expect(result.navigated).toBe(true);
    expect(result.reason).toBe('scheduled_location');
  });

  it('should return not navigated when no work location assigned', () => {
    defineSchedule('npc-navigate', [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ]);
    // No work location assigned

    const result = navigateToSchedule('npc-navigate');

    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_work_location');
    expect(result.destination.x).toBe(0);
    expect(result.destination.y).toBe(0);
  });

  it('should return not navigated when schedule does not exist', () => {
    const result = navigateToSchedule('npc-navigate');

    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_work_location');
  });

  it('should not mutate the destination position', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-navigate', entries);
    assignWorkLocation('npc-navigate', { x: 5, y: 10 }, 'work');

    const result = navigateToSchedule('npc-navigate');
    expect(result.destination).toEqual({ x: 5, y: 10 });
  });

  it('should use the work location even if schedule has different location', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 1, locationY: 1, repeat: true },
    ];
    defineSchedule('npc-navigate', entries);
    assignWorkLocation('npc-navigate', { x: 100, y: 200 }, 'work');

    const result = navigateToSchedule('npc-navigate');
    expect(result.destination.x).toBe(100);
    expect(result.destination.y).toBe(200);
  });

  it('should return TilePos shape for destination', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 50, locationY: 50, repeat: true },
    ];
    defineSchedule('npc-navigate', entries);
    assignWorkLocation('npc-navigate', { x: 50, y: 50 }, 'work');

    const result = navigateToSchedule('npc-navigate');
    expect('x' in result.destination).toBe(true);
    expect('y' in result.destination).toBe(true);
  });

  it('should handle negative tile coordinates', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: -10, locationY: -20, repeat: true },
    ];
    defineSchedule('npc-navigate', entries);
    assignWorkLocation('npc-navigate', { x: -10, y: -20 }, 'work');

    const result = navigateToSchedule('npc-navigate');
    expect(result.destination.x).toBe(-10);
    expect(result.destination.y).toBe(-20);
    expect(result.navigated).toBe(true);
  });
});

describe('GAME-NPC-SCHEDULE-R003 — Navigate to time slot', () => {
  afterEach(() => {
    clearSchedule('npc-time-schedule');
    clearAllSchedules();
    clearAllWorkLocations();
  });

  it('should navigate to the scheduled location for a time slot', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 30, locationY: 40, repeat: true },
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 10);

    expect(result.navigated).toBe(true);
    expect(result.destination.x).toBe(30);
    expect(result.destination.y).toBe(40);
    expect(result.reason).toBe('scheduled_time_slot');
  });

  it('should use the first matching entry for the time slot', () => {
    const entries: ScheduleEntry[] = [
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 5, locationY: 5, repeat: true },
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 30, locationY: 40, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 12);
    // 'eat' is first in array, startHour=12 <= 12 <= endHour=13
    expect(result.destination.x).toBe(5);
    expect(result.destination.y).toBe(5);
  });

  it('should return not navigated when no schedule exists', () => {
    const result = navigateToTimeSlot('npc-time-schedule', 10);

    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_active_schedule');
  });

  it('should return not navigated when schedule is inactive', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);
    getSchedule('npc-time-schedule')!.active = false;

    const result = navigateToTimeSlot('npc-time-schedule', 10);

    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_active_schedule');
  });

  it('should return not navigated when no time slot matches', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 23);

    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_time_slot');
  });

  it('should handle hour 0 without midnight wrap', () => {
    const entries: ScheduleEntry[] = [
      { id: 'sleep', timeRange: { startHour: 22, endHour: 6 }, activity: 'rest', locationX: 100, locationY: 200, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 0);
    // Source handles midnight wrap: 0 <= 6 matches the 22-6 range
    expect(result.navigated).toBe(true);
  });

  it('should handle hour 23', () => {
    const entries: ScheduleEntry[] = [
      { id: 'night', timeRange: { startHour: 20, endHour: 23 }, activity: 'night', locationX: 7, locationY: 8, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 23);
    expect(result.navigated).toBe(true);
    expect(result.destination.x).toBe(7);
    expect(result.destination.y).toBe(8);
  });

  it('should return TilePos shape for destination', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 0, locationY: 0, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 10);
    expect('x' in result.destination).toBe(true);
    expect('y' in result.destination).toBe(true);
  });

  it('should handle single hour time slot', () => {
    const entries: ScheduleEntry[] = [
      { id: 'meet', timeRange: { startHour: 14, endHour: 14 }, activity: 'meeting', locationX: 42, locationY: 42, repeat: false },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 14);
    expect(result.navigated).toBe(true);
    expect(result.destination.x).toBe(42);
    expect(result.destination.y).toBe(42);
  });

  it('should include npcId in result', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 10);
    expect(result.npcId).toBe('npc-time-schedule');
  });

  it('should use inclusive bounds: startHour inclusive', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 1, locationY: 1, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 8);
    expect(result.navigated).toBe(true);
  });

  it('should use inclusive bounds: endHour inclusive', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 2, locationY: 2, repeat: true },
    ];
    defineSchedule('npc-time-schedule', entries);

    const result = navigateToTimeSlot('npc-time-schedule', 16);
    expect(result.navigated).toBe(true);
  });
});
