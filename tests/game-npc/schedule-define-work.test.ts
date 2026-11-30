// GAME-NPC-SCHEDULE-R001 / R002 — Schedule definition and work location
import { describe, it, expect, beforeEach } from 'vitest';
import type { ScheduleEntry, TilePos } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SCHEDULE-R001 — Schedule definition', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should define an NPC schedule', async () => {
    const { defineSchedule, getSchedule } =
      await import('../../src/npc/schedule/define.ts');

    const entries: ScheduleEntry[] = [
      {
        id: 'entry-1',
        timeRange: { startHour: 8, endHour: 17 },
        activity: 'work',
        locationX: 10,
        locationY: 10,
        repeat: true,
      },
    ];

    const schedule = defineSchedule('npc-1', entries);
    expect(schedule.npcId).toBe('npc-1');
    expect(schedule.active).toBe(true);
    expect(schedule.entries).toHaveLength(1);
  });

  it('should store and retrieve schedule', async () => {
    const { defineSchedule, getSchedule } =
      await import('../../src/npc/schedule/define.ts');

    const entries: ScheduleEntry[] = [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'idle', locationX: 0, locationY: 0, repeat: false },
    ];
    defineSchedule('npc-1', entries);
    const retrieved = getSchedule('npc-1');
    expect(retrieved).toBeDefined();
    expect(retrieved!.entries).toHaveLength(1);
  });

  it('should return undefined for non-existent schedule', async () => {
    const { getSchedule } = await import('../../src/npc/schedule/define.ts');
    expect(getSchedule('npc-nope')).toBeUndefined();
  });

  it('should list all schedules', async () => {
    const { defineSchedule, getAllSchedules } =
      await import('../../src/npc/schedule/define.ts');

    defineSchedule('npc-a', [{ id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'a', locationX: 0, locationY: 0, repeat: false }]);
    defineSchedule('npc-b', [{ id: 'e2', timeRange: { startHour: 0, endHour: 23 }, activity: 'b', locationX: 0, locationY: 0, repeat: false }]);
    expect(getAllSchedules()).toHaveLength(2);
  });

  it('should disable a schedule', async () => {
    const { defineSchedule, disableSchedule, getSchedule } =
      await import('../../src/npc/schedule/define.ts');

    defineSchedule('npc-dis', [{ id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'a', locationX: 0, locationY: 0, repeat: false }]);
    disableSchedule('npc-dis');
    expect(getSchedule('npc-dis')!.active).toBe(false);
  });

  it('should add an entry to a schedule', async () => {
    const { defineSchedule, addEntry, getSchedule } =
      await import('../../src/npc/schedule/define.ts');

    defineSchedule('npc-add', []);
    addEntry('npc-add', {
      id: 'e2',
      timeRange: { startHour: 12, endHour: 13 },
      activity: 'eat',
      locationX: 5,
      locationY: 5,
      repeat: false,
    });
    expect(getSchedule('npc-add')!.entries).toHaveLength(1);
  });

  it('should clear a schedule', async () => {
    const { defineSchedule, clearSchedule, getSchedule } =
      await import('../../src/npc/schedule/define.ts');

    defineSchedule('npc-clear', []);
    expect(clearSchedule('npc-clear')).toBe(true);
    expect(getSchedule('npc-clear')).toBeUndefined();
  });

  it('should return false clearing non-existent schedule', async () => {
    const { clearSchedule } = await import('../../src/npc/schedule/define.ts');
    expect(clearSchedule('npc-nope')).toBe(false);
  });
});

describe('GAME-NPC-SCHEDULE-R002 — Work location assignment', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should assign a work location', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { assignWorkLocation, getWorkLocation } =
      await import('../../src/npc/schedule/work.ts');

    defineSchedule('npc-wk', [
      { id: 'entry-work', timeRange: { startHour: 8, endHour: 17 }, activity: 'work', locationX: 0, locationY: 0, repeat: true },
    ]);

    const location = assignWorkLocation('npc-wk', { x: 15, y: 20 }, 'entry-work');
    expect(location.npcId).toBe('npc-wk');
    expect(location.location.x).toBe(15);
    expect(location.assigned).toBe(true);

    const fetched = getWorkLocation('npc-wk');
    expect(fetched!.location.x).toBe(15);
  });

  it('should update schedule entry location', async () => {
    const { defineSchedule, addEntry, getSchedule } = await import('../../src/npc/schedule/define.ts');
    const { assignWorkLocation } = await import('../../src/npc/schedule/work.ts');

    defineSchedule('npc-upd', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'work', locationX: 0, locationY: 0, repeat: false },
    ]);

    assignWorkLocation('npc-upd', { x: 100, y: 200 }, 'e1');
    const schedule = getSchedule('npc-upd');
    expect(schedule!.entries[0].locationX).toBe(100);
    expect(schedule!.entries[0].locationY).toBe(200);
  });

  it('should remove a work location', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { assignWorkLocation, removeWorkLocation, getWorkLocation } =
      await import('../../src/npc/schedule/work.ts');

    defineSchedule('npc-rm', [{ id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'a', locationX: 0, locationY: 0, repeat: false }]);
    assignWorkLocation('npc-rm', { x: 1, y: 2 }, 'e1');
    removeWorkLocation('npc-rm');
    expect(getWorkLocation('npc-rm')).toBeUndefined();
  });

  it('should get all work locations', async () => {
    const { defineSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { assignWorkLocation, getAllWorkLocations } =
      await import('../../src/npc/schedule/work.ts');

    defineSchedule('npc-a', [{ id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'a', locationX: 0, locationY: 0, repeat: false }]);
    defineSchedule('npc-b', [{ id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'b', locationX: 0, locationY: 0, repeat: false }]);
    assignWorkLocation('npc-a', { x: 1, y: 1 }, 'e1');
    assignWorkLocation('npc-b', { x: 2, y: 2 }, 'e1');
    const all = getAllWorkLocations();
    expect(all.size).toBe(2);
  });
});
