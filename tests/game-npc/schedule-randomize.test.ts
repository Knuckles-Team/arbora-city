// GAME-NPC-SCHEDULE-R006 — Schedule randomization
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-SCHEDULE-R006 — Randomize schedule', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should randomize an NPC schedule', async () => {
    const { defineSchedule } = await import('../../src/npc/schedule/define.ts');
    const { randomizeSchedule, ScheduleTemplate } = await import('../../src/npc/schedule/randomize.ts');

    defineSchedule('npc-rand-sched', [
      { id: 'e1', timeRange: { startHour: 0, endHour: 23 }, activity: 'original', locationX: 0, locationY: 0, repeat: false },
    ]);

    const result = randomizeSchedule('npc-rand-sched');
    expect(result.randomized).toBe(true);
    expect(result.newEntryCount).toBeGreaterThanOrEqual(1);
  });

  it('should return zero for non-existent NPC', async () => {
    const { randomizeSchedule } = await import('../../src/npc/schedule/randomize.ts');

    const result = randomizeSchedule('npc-no-schedule');
    expect(result.newEntryCount).toBe(0);
    expect(result.randomized).toBe(false);
  });

  it('should add entries from templates', async () => {
    const { defineSchedule, getSchedule, addEntry } = await import('../../src/npc/schedule/define.ts');
    const { randomizeSchedule } = await import('../../src/npc/schedule/randomize.ts');

    defineSchedule('npc-entries', [
      { id: 'e0', timeRange: { startHour: 0, endHour: 23 }, activity: 'orig', locationX: 0, locationY: 0, repeat: false },
    ]);

    randomizeSchedule('npc-entries');
    const schedule = getSchedule('npc-entries');
    // Original entry plus new randomized ones
    expect(schedule!.entries.length).toBeGreaterThan(1);
  });
});
