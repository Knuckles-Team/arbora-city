import { describe, it, expect, afterEach } from 'vitest';
import {
  defineSchedule,
  clearSchedule,
  disableSchedule,
} from '../../src/npc/schedule/define.ts';
import {
  skipBrokenSchedule,
  type ScheduleSkipResult,
} from '../../src/npc/schedule/skip.ts';
import type { ScheduleEntry, TilePos } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SCHEDULE-R005 — Skip broken schedule', () => {
  afterEach(() => {
    clearSchedule('npc-skip');
    clearSchedule('npc-skip2');
  });

  it('should skip when location is blocked', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);

    expect(result.skippedEntry).toBe('work');
    expect(result.reason).toBe('location_blocked');
    expect(result.nextAction).toBe('find_alternative');
  });

  it('should not skip when no locations are blocked', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 100, y: 100 }]);

    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('none');
    expect(result.nextAction).toBe('continue_schedule');
  });

  it('should return no_schedule when NPC has no schedule', () => {
    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);

    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('no_schedule');
    expect(result.nextAction).toBe('idle');
  });

  it('should return no_schedule when schedule is disabled', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);
    disableSchedule('npc-skip');

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);

    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('no_schedule');
  });

  it('should only skip the first blocked entry', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }, { x: 10, y: 10 }]);

    expect(result.skippedEntry).toBe('work');
    // Should only report the first blocked entry
  });

  it('should handle empty blocked locations list', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, []);

    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('none');
  });

  it('should handle multiple entries and find first blocked one', () => {
    const entries: ScheduleEntry[] = [
      { id: 'eat', timeRange: { startHour: 12, endHour: 13 }, activity: 'eat', locationX: 1, locationY: 1, repeat: true },
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
      { id: 'rest', timeRange: { startHour: 22, endHour: 6 }, activity: 'rest', locationX: 10, locationY: 10, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);

    expect(result.skippedEntry).toBe('work');
  });

  it('should use npcId from the result', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);
    expect(result.npcId).toBe('npc-skip');
  });

  it('should handle negative tile coordinates in blocked list', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: -5, locationY: -10, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: -5, y: -10 }]);

    expect(result.skippedEntry).toBe('work');
  });

  it('should handle multiple blocked locations and find the first one in entry order', () => {
    const entries: ScheduleEntry[] = [
      { id: 'entry-a', timeRange: { startHour: 0, endHour: 1 }, activity: 'a', locationX: 1, locationY: 1, repeat: true },
      { id: 'entry-b', timeRange: { startHour: 2, endHour: 3 }, activity: 'b', locationX: 2, locationY: 2, repeat: true },
      { id: 'entry-c', timeRange: { startHour: 4, endHour: 5 }, activity: 'c', locationX: 3, locationY: 3, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [
      { x: 3, y: 3 },
      { x: 1, y: 1 },
    ]);

    // entry-a (1,1) is first in array and is blocked
    expect(result.skippedEntry).toBe('entry-a');
  });

  it('should not skip entries that are partially blocked', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 6 }]);

    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('none');
  });

  it('should handle single entry schedule', () => {
    const entries: ScheduleEntry[] = [
      { id: 'only', timeRange: { startHour: 12, endHour: 12 }, activity: 'lunch', locationX: 3, locationY: 3, repeat: false },
    ];
    defineSchedule('npc-skip', entries);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 3, y: 3 }]);
    expect(result.skippedEntry).toBe('only');
  });

  it('should handle empty schedule (no entries to check)', () => {
    defineSchedule('npc-skip', []);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);
    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('none');
  });

  it('should return correct result type structure', () => {
    defineSchedule('npc-skip', []);
    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, []);
    expect(result).toHaveProperty('npcId');
    expect(result).toHaveProperty('skippedEntry');
    expect(result).toHaveProperty('reason');
    expect(result).toHaveProperty('nextAction');
  });

  it('should use current location parameter without modifying blocked check', () => {
    const entries: ScheduleEntry[] = [
      { id: 'work', timeRange: { startHour: 8, endHour: 16 }, activity: 'work', locationX: 5, locationY: 5, repeat: true },
    ];
    defineSchedule('npc-skip', entries);

    // currentLocation is passed but only used for context; the block check is
    // based on blockedLocations only. NPC at (100,200) doesn't affect the result.
    const result = skipBrokenSchedule('npc-skip', { x: 100, y: 200 }, [{ x: 5, y: 5 }]);
    expect(result.skippedEntry).toBe('work');
  });
});
