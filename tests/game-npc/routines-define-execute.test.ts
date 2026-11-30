// GAME-NPC-ROUTINES-R001 / R002 — Routine definition and execution
import { describe, it, expect, beforeEach } from 'vitest';
import type { RoutineStep } from '../../src/npc/base-types.ts';

describe('GAME-NPC-ROUTINES-R001 — Routine definition', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should define a daily routine', async () => {
    const { defineDailyRoutine, getRoutine, removeStep } =
      await import('../../src/npc/routines/define.ts');

    const steps: RoutineStep[] = [
      { id: 'step-1', action: 'wake up', durationSeconds: 60 },
      { id: 'step-2', action: 'eat breakfast', durationSeconds: 300 },
    ];

    const routine = defineDailyRoutine('npc-1', 'Morning routine', steps);
    expect(routine.id).toMatch(/^routine-/);
    expect(routine.name).toBe('Morning routine');
    expect(routine.steps).toHaveLength(2);
    expect(routine.active).toBe(true);
    expect(routine.currentStepId).toBe('step-1');
  });

  it('should store and retrieve routine by npcId', async () => {
    const { defineDailyRoutine, getRoutine, getAllRoutines, removeStep } =
      await import('../../src/npc/routines/define.ts');

    const steps: RoutineStep[] = [{ id: 's1', action: 'a', durationSeconds: 60 }];
    defineDailyRoutine('npc-1', 'Test', steps);

    const retrieved = getRoutine('npc-1');
    expect(retrieved).toBeDefined();
    expect(retrieved!.name).toBe('Test');
  });

  it('should list all routines', async () => {
    const { defineDailyRoutine, getAllRoutines } =
      await import('../../src/npc/routines/define.ts');

    defineDailyRoutine('npc-a', 'Routine A', [{ id: 's1', action: 'a', durationSeconds: 60 }]);
    defineDailyRoutine('npc-b', 'Routine B', [{ id: 's2', action: 'b', durationSeconds: 60 }]);

    const all = getAllRoutines();
    expect(all).toHaveLength(2);
  });

  it('should add a step to a routine', async () => {
    const { defineDailyRoutine, addStep, getRoutine } =
      await import('../../src/npc/routines/define.ts');

    const steps: RoutineStep[] = [{ id: 's1', action: 'a', durationSeconds: 60 }];
    defineDailyRoutine('npc-add', 'Add', steps);
    addStep('npc-add', { id: 's2', action: 'b', durationSeconds: 120 });

    const routine = getRoutine('npc-add');
    expect(routine!.steps).toHaveLength(2);
  });

  it('should remove a step from a routine', async () => {
    const { defineDailyRoutine, removeStep, getRoutine } =
      await import('../../src/npc/routines/define.ts');

    const steps: RoutineStep[] = [
      { id: 's1', action: 'a', durationSeconds: 60 },
      { id: 's2', action: 'b', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-remove', 'Remove', steps);
    const removed = removeStep('npc-remove', 's1');
    expect(removed).toBe(true);

    const routine = getRoutine('npc-remove');
    expect(routine!.steps).toHaveLength(1);
  });

  it('should return false when removing non-existent step', async () => {
    const { defineDailyRoutine, removeStep } =
      await import('../../src/npc/routines/define.ts');

    defineDailyRoutine('npc-nope', 'Nope', [{ id: 's1', action: 'a', durationSeconds: 60 }]);
    expect(removeStep('npc-nope', 'nonexistent')).toBe(false);
  });

  it('should disable a routine', async () => {
    const { defineDailyRoutine, disableRoutine, getRoutine } =
      await import('../../src/npc/routines/define.ts');

    defineDailyRoutine('npc-disable', 'Disable', [{ id: 's1', action: 'a', durationSeconds: 60 }]);
    disableRoutine('npc-disable');

    const routine = getRoutine('npc-disable');
    expect(routine!.active).toBe(false);
  });

  it('should return false disabling non-existent routine', async () => {
    const { disableRoutine } = await import('../../src/npc/routines/define.ts');
    expect(disableRoutine('npc-nope')).toBe(false);
  });
});

describe('GAME-NPC-ROUTINES-R002 — Routine execution', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should execute a routine step', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { executeRoutine } = await import('../../src/npc/routines/execute.ts');

    const steps: RoutineStep[] = [
      { id: 'step-1', action: 'wake up', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-1', 'Morning', steps);

    const result = executeRoutine('npc-1', 0);
    expect(result.stepId).toBe('step-1');
    expect(result.action).toBe('wake up');
    expect(result.completed).toBe(false);
    expect(result.remainingMs).toBe(60000);
  });

  it('should mark step as completed after duration', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { executeRoutine } = await import('../../src/npc/routines/execute.ts');

    const steps: RoutineStep[] = [
      { id: 'step-1', action: 'wake up', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-done', 'Done', steps);

    const result = executeRoutine('npc-done', 60000);
    expect(result.completed).toBe(true);
    expect(result.remainingMs).toBe(0);
  });

  it('should return idle for NPC without routine', async () => {
    const { executeRoutine } = await import('../../src/npc/routines/execute.ts');

    const result = executeRoutine('npc-no-routine', 0);
    expect(result.action).toBe('idle');
    expect(result.completed).toBe(true);
    expect(result.stepId).toBe('');
  });

  it('should return idle for disabled routine', async () => {
    const { defineDailyRoutine, disableRoutine } =
      await import('../../src/npc/routines/define.ts');
    const { executeRoutine } = await import('../../src/npc/routines/execute.ts');

    defineDailyRoutine('npc-disabled', 'Off', [{ id: 's1', action: 'a', durationSeconds: 60 }]);
    disableRoutine('npc-disabled');

    const result = executeRoutine('npc-disabled', 0);
    expect(result.action).toBe('idle');
  });

  it('should calculate remainingMs correctly', async () => {
    const { defineDailyRoutine } = await import('../../src/npc/routines/define.ts');
    const { executeRoutine } = await import('../../src/npc/routines/execute.ts');

    const steps: RoutineStep[] = [
      { id: 's1', action: 'test', durationSeconds: 120 },
    ];
    defineDailyRoutine('npc-rem', 'Remaining', steps);

    const result = executeRoutine('npc-rem', 30000);
    expect(result.remainingMs).toBe(90000);
  });
});
