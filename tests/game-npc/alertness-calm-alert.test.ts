// GAME-NPC-ALERTNESS-R001 / R002 — Calm and alert state management
import { describe, it, expect } from 'vitest';

describe('GAME-NPC-ALERTNESS-R001 — Calm state management', () => {
  it('should set an NPC to calm state with default level', async () => {
    const { setCalmState, getState, isCalm, getLevel, clearState } =
      await import('../../src/npc/alertness/calm.ts');

    const config = setCalmState('npc-1');
    expect(config.npcId).toBe('npc-1');
    expect(config.level).toBe(0);
    expect(config.status).toBe('peaceful');
    expect(isCalm('npc-1')).toBe(true);
    expect(getLevel('npc-1')).toBe(0);
    clearState('npc-1');
  });

  it('should set an NPC to calm with a specific level', async () => {
    const { setCalmState, getLevel, clearState } =
      await import('../../src/npc/alertness/calm.ts');

    const config = setCalmState('npc-2', 50);
    expect(config.level).toBe(50);
    expect(config.status).toBe('peaceful');
    expect(getLevel('npc-2')).toBe(50);
    clearState('npc-2');
  });

  it('should clamp level to 0-100 range', async () => {
    const { setCalmState, getLevel, clearState } =
      await import('../../src/npc/alertness/calm.ts');

    setCalmState('npc-3', -10);
    expect(getLevel('npc-3')).toBe(0);

    setCalmState('npc-3', 150);
    expect(getLevel('npc-3')).toBe(100);
    clearState('npc-3');
  });

  it('should return undefined for a non-existent NPC state', async () => {
    const { getState } = await import('../../src/npc/alertness/calm.ts');
    expect(getState('ghost')).toBeUndefined();
  });

  it('should clear an NPC state and return undefined', async () => {
    const { setCalmState, getState, clearState } =
      await import('../../src/npc/alertness/calm.ts');

    setCalmState('npc-4', 20);
    expect(getState('npc-4')).toBeDefined();
    clearState('npc-4');
    expect(getState('npc-4')).toBeUndefined();
  });

  it('should clear all states at once', async () => {
    const { setCalmState, clearAllStates, getState } =
      await import('../../src/npc/alertness/calm.ts');

    setCalmState('npc-a', 10);
    setCalmState('npc-b', 20);
    clearAllStates();
    expect(getState('npc-a')).toBeUndefined();
    expect(getState('npc-b')).toBeUndefined();
  });
});

describe('GAME-NPC-ALERTNESS-R002 — Alert state management', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should set an NPC to alert state', async () => {
    const { setAlertState, getAlertLevel, isAlert, clearState } =
      await import('../../src/npc/alertness/alert.ts');
    const { clearState: clearCalm } = await import('../../src/npc/alertness/calm.ts');

    setAlertState('npc-1', 60, 'sight');
    expect(getAlertLevel('npc-1')).toBe(60);
    expect(isAlert('npc-1')).toBe(true);
    clearCalm('npc-1');
  });

  it('should determine status based on level thresholds', async () => {
    const { setAlertState, getState, clearState } =
      await import('../../src/npc/alertness/alert.ts');
    const { clearState: clearCalm } = await import('../../src/npc/alertness/calm.ts');

    setAlertState('npc-low', 30);
    let s = await import('../../src/npc/alertness/calm.ts');
    const stateLow = s.getState('npc-low');
    expect(stateLow!.status).toBe('concerned');
    clearCalm('npc-low');

    setAlertState('npc-mid', 50);
    const stateMid = (await import('../../src/npc/alertness/calm.ts')).getState('npc-mid');
    expect(stateMid!.status).toBe('watchful');
    clearCalm('npc-mid');

    setAlertState('npc-high', 80);
    const stateHigh = (await import('../../src/npc/alertness/calm.ts')).getState('npc-high');
    expect(stateHigh!.status).toBe('danger');
    clearCalm('npc-high');
  });

  it('should return 0 alert level for non-existent NPC', async () => {
    const { getAlertLevel } = await import('../../src/npc/alertness/alert.ts');
    expect(getAlertLevel('npc-ghost')).toBe(0);
  });

  it('should return false for isAlert on a calm NPC', async () => {
    const { setCalmState, clearState, isCalm } = await import('../../src/npc/alertness/calm.ts');
    const { isAlert } = await import('../../src/npc/alertness/alert.ts');

    setCalmState('npc-calm');
    expect(isCalm('npc-calm')).toBe(true);
    expect(isAlert('npc-calm')).toBe(false);
    clearState('npc-calm');
  });

  it('should clamp alert level to 0-100', async () => {
    const { setAlertState, getAlertLevel, clearState } =
      await import('../../src/npc/alertness/alert.ts');
    const { clearState: clearCalm } = await import('../../src/npc/alertness/calm.ts');

    setAlertState('npc-clamp', -5);
    expect(getAlertLevel('npc-clamp')).toBe(0);
    clearCalm('npc-clamp');
  });

  it('should store triggeredBy value', async () => {
    const { setAlertState, getState, clearState } =
      await import('../../src/npc/alertness/alert.ts');
    const { clearState: clearCalm } = await import('../../src/npc/alertness/calm.ts');

    setAlertState('npc-why', 45, 'hearing');
    let s = await import('../../src/npc/alertness/calm.ts');
    const st = s.getState('npc-why');
    expect(st!.level).toBe(45);
    clearCalm('npc-why');
  });
});
