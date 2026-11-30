// GAME-NPC-ROUTINES-R005 — Routine break
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-ROUTINES-R005 — Break routine', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should break a routine and disable it', async () => {
    const { defineDailyRoutine, getRoutine } =
      await import('../../src/npc/routines/define');
    const { breakRoutine } = await import('../../src/npc/routines/break');

    const steps = [
      { id: 's1', action: 'work', durationSeconds: 60 },
      { id: 's2', action: 'rest', durationSeconds: 60 },
    ];
    defineDailyRoutine('npc-break', 'Breakable', steps);

    const result = breakRoutine('npc-break', 'emergency');
    expect(result.broken).toBe(true);
    expect(result.reason).toBe('emergency');
    expect(result.pausedStep).toBe('s1');

    const routine = getRoutine('npc-break');
    expect(routine!.active).toBe(false);
  });

  it('should return false for non-existent routine', async () => {
    const { breakRoutine } = await import('../../src/npc/routines/break');

    const result = breakRoutine('npc-nope');
    expect(result.broken).toBe(false);
    expect(result.pausedStep).toBe('');
  });

  it('should resume a broken routine', async () => {
    const { defineDailyRoutine, getRoutine } =
      await import('../../src/npc/routines/define');
    const { breakRoutine, resumeRoutine } =
      await import('../../src/npc/routines/break');

    defineDailyRoutine('npc-resume', 'Resumable', [{ id: 's1', action: 'a', durationSeconds: 60 }]);
    breakRoutine('npc-resume');

    const resumed = resumeRoutine('npc-resume');
    expect(resumed).toBe(true);
    expect(getRoutine('npc-resume')!.active).toBe(true);
  });

  it('should return false when resuming non-existent routine', async () => {
    const { resumeRoutine } = await import('../../src/npc/routines/break');
    expect(resumeRoutine('npc-nope')).toBe(false);
  });
});
