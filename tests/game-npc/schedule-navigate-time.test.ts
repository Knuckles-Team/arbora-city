// GAME-NPC-SCHEDULE-R003 / R004 / R005 — Schedule navigation, time, and skip
import { describe, it, expect, beforeEach } from 'vitest';
import type { TilePos } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SCHEDULE-R003 — Schedule navigation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should navigate to work location', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { assignWorkLocation } = await import('../../src/npc/schedule/work.ts');
    const { navigateToSchedule } = await import('../../src/npc/schedule/navigate.ts');

    defineSchedule('npc-nav', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);
    assignWorkLocation('npc-nav', { x: 30, y: 40 }, 'e1');

    const result = navigateToSchedule('npc-nav');
    expect(result.navigated).toBe(true);
    expect(result.destination.x).toBe(30);
    expect(result.destination.y).toBe(40);
  });

  it('should return error when no work location assigned', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { navigateToSchedule } = await import('../../src/npc/schedule/navigate.ts');

    defineSchedule('npc-no-wl', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);

    const result = navigateToSchedule('npc-no-wl');
    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_work_location');
  });

  it('should navigate to time slot', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { navigateToTimeSlot } = await import('../../src/npc/schedule/navigate.ts');

    defineSchedule('npc-ts', [
      { id: 'e1', timeRange: { startHour: 8, endHour: 17 }, activity: 'work', locationX: 50, locationY: 60, repeat: true },
    ]);

    const result = navigateToTimeSlot('npc-ts', 10);
    expect(result.navigated).toBe(true);
    expect(result.destination.x).toBe(50);
    expect(result.destination.y).toBe(60);
  });

  it('should return error for out-of-range time slot', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { navigateToTimeSlot } = await import('../../src/npc/schedule/navigate.ts');

    defineSchedule('npc-out', [
      { id: 'e1', timeRange: { startHour: 8, endHour: 17 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);

    const result = navigateToTimeSlot('npc-out', 3);
    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_time_slot');
  });

  it('should return error for inactive schedule', async () => {
    const { defineSchedule, disableSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { navigateToSchedule, navigateToTimeSlot } = await import('../../src/npc/schedule/navigate.ts');

    defineSchedule('npc-inact', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);
    disableSchedule('npc-inact');

    expect(navigateToSchedule('npc-inact').navigated).toBe(false);
    expect(navigateToTimeSlot('npc-inact', 10).navigated).toBe(false);
  });
});

describe('GAME-NPC-SCHEDULE-R004 — Follow schedule by time', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should find active entry by current hour', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { followSchedule } = await import('../../src/npc/schedule/time.ts');

    defineSchedule('npc-time', [
      { id: 'morning', timeRange: { startHour: 6, endHour: 12 }, activity: 'morning', locationX: 5, locationY: 5, repeat: false },
      { id: 'afternoon', timeRange: { startHour: 12, endHour: 18 }, activity: 'afternoon', locationX: 10, locationY: 10, repeat: false },
    ]);

    const result = followSchedule('npc-time', 9);
    expect(result.activeEntry).toBe('morning');
    expect(result.activeActivity).toBe('morning');
    expect(result.locationX).toBe(5);
    expect(result.locationY).toBe(5);
  });

  it('should find next entry', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { followSchedule } = await import('../../src/npc/schedule/time.ts');

    defineSchedule('npc-next', [
      { id: 'morning', timeRange: { startHour: 6, endHour: 12 }, activity: 'morning', locationX: 5, locationY: 5, repeat: false },
      { id: 'afternoon', timeRange: { startHour: 12, endHour: 18 }, activity: 'afternoon', locationX: 10, locationY: 10, repeat: false },
    ]);

    const result = followSchedule('npc-next', 9);
    expect(result.nextEntry).toBe('afternoon');
  });

  it('should return idle for no active entry', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { followSchedule } = await import('../../src/npc/schedule/time.ts');

    defineSchedule('npc-idle', [
      { id: 'work', timeRange: { startHour: 8, endHour: 17 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);

    const result = followSchedule('npc-idle', 22);
    expect(result.activeEntry).toBeNull();
    expect(result.activeActivity).toBe('idle');
  });

  it('should return idle for inactive schedule', async () => {
    const { defineSchedule, disableSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { followSchedule } = await import('../../src/npc/schedule/time.ts');

    defineSchedule('npc-inact2', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);
    disableSchedule('npc-inact2');

    const result = followSchedule('npc-inact2', 10);
    expect(result.activeActivity).toBe('idle');
  });

  it('should get next scheduled time', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { getNextScheduledTime } = await import('../../src/npc/schedule/time.ts');

    defineSchedule('npc-nst', [
      { id: 'e1', timeRange: { startHour: 8, endHour: 17 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);

    expect(getNextScheduledTime('npc-nst', 5)).toBe(8);
    expect(getNextScheduledTime('npc-nst', 20)).toBeNull();
  });
});

describe('GAME-NPC-SCHEDULE-R005 — Skip broken schedule', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should skip an entry with blocked location', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { skipBrokenSchedule } = await import('../../src/npc/schedule/skip.ts');

    defineSchedule('npc-skip', [
      { id: 'blocked', timeRange: { startHour: 8, endHour: 12 }, activity: 'work', locationX: 5, locationY: 5, repeat: false },
      { id: 'ok', timeRange: { startHour: 12, endHour: 17 }, activity: 'rest', locationX: 10, locationY: 10, repeat: false },
    ]);

    const result = skipBrokenSchedule('npc-skip', { x: 0, y: 0 }, [{ x: 5, y: 5 }]);
    expect(result.skippedEntry).toBe('blocked');
    expect(result.reason).toBe('location_blocked');
  });

  it('should return none when no locations are blocked', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { skipBrokenSchedule } = await import('../../src/npc/schedule/skip.ts');

    defineSchedule('npc-ok', [
      { id: 'e1', timeRange: { startHour: 8, endHour: 12 }, activity: 'work', locationX: 5, locationY: 5, repeat: false },
    ]);

    const result = skipBrokenSchedule('npc-ok', { x: 0, y: 0 }, [{ x: 100, y: 100 }]);
    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('none');
    expect(result.nextAction).toBe('continue_schedule');
  });

  it('should return no-schedule for non-existent NPC', async () => {
    const { skipBrokenSchedule } = await import('../../src/npc/schedule/skip.ts');

    const result = skipBrokenSchedule('npc-nope', { x: 0, y: 0 }, []);
    expect(result.skippedEntry).toBeNull();
    expect(result.reason).toBe('no_schedule');
  });
});
