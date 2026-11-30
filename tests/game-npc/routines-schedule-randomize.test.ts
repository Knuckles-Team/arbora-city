// GAME-NPC-ROUTINES-R003 / R004 — Routine scheduling and randomization
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-ROUTINES-R003 — Routine scheduling by time', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should schedule routine activities by time', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { scheduleRoutineTime } = await import('../../src/npc/routines/schedule.ts');

    const steps = [
      { id: 'wake', action: 'wake up', durationSeconds: 60 },
      { id: 'eat', action: 'eat', durationSeconds: 300 },
      { id: 'work', action: 'work', durationSeconds: 3600 },
    ];
    defineDailyRoutine('npc-sched', 'Schedule', steps);

    const result = scheduleRoutineTime('npc-sched', 8);
    expect(result.currentTime).toBe(8);
    expect(result.scheduledAction).toBeDefined();
    expect(result.stepId).toBeDefined();
  });

  it('should return idle for NPC without routine', async () => {
    const { scheduleRoutineTime } = await import('../../src/npc/routines/schedule.ts');

    const result = scheduleRoutineTime('npc-no', 12);
    expect(result.scheduledAction).toBe('idle');
    expect(result.nextActionTime).toBeNull();
  });

  it('should round-robin through steps', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { scheduleRoutineTime } = await import('../../src/npc/routines/schedule.ts');

    const steps = [
      { id: 's1', action: 'action-1', durationSeconds: 60 },
      { id: 's2', action: 'action-2', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-rr', 'RR', steps);

    const r1 = scheduleRoutineTime('npc-rr', 10);
    const r2 = scheduleRoutineTime('npc-rr', 11);
    expect(r1.scheduledAction).not.toBe(r2.scheduledAction);
  });

  it('should include next action time', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { scheduleRoutineTime } = await import('../../src/npc/routines/schedule.ts');

    const steps = [
      { id: 's1', action: 'a', durationSeconds: 60 },
      { id: 's2', action: 'b', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-next', 'Next', steps);

    const result = scheduleRoutineTime('npc-next', 0);
    expect(result.nextActionTime).toBeDefined();
  });
});

describe('GAME-NPC-ROUTINES-R004 — Routine randomization', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should randomize routine steps order', async () => {
    const { defineDailyRoutine, getRoutine } = await import('../../src/npc/routines/define.ts');
    const { randomizeRoutine } = await import('../../src/npc/routines/randomize.ts');

    const steps = [
      { id: 's1', action: 'a', durationSeconds: 60 },
      { id: 's2', action: 'b', durationSeconds: 60 },
      { id: 's3', action: 'c', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-rand', 'Random', steps);

    const result = randomizeRoutine('npc-rand');
    expect(result.npcId).toBe('npc-rand');
    expect(result.shuffledCount).toBe(3);
  });

  it('should return 0 shuffled count for non-existent NPC', async () => {
    const { randomizeRoutine } = await import('../../src/npc/routines/randomize.ts');

    const result = randomizeRoutine('npc-nope');
    expect(result.shuffledCount).toBe(0);
  });

  it('should create a randomized routine from template', async () => {
    const { getRoutine } = await import('../../src/npc/routines/define.ts');
    const { randomizeFromTemplate } = await import('../../src/npc/routines/randomize.ts');

    const templateSteps = [
      { id: 't1', action: 'template-a', durationSeconds: 60 },
      { id: 't2', action: 'template-b', durationSeconds: 60 },
    ];

    const result = randomizeFromTemplate('npc-template', templateSteps);
    expect(result.shuffledCount).toBe(2);

    const routine = getRoutine('npc-template');
    expect(routine).toBeDefined();
    expect(routine!.name).toContain('random-routine');
  });
});
