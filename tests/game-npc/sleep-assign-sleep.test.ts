// GAME-NPC-SLEEP-R001 / R002 — Bedroom assignment and sleep initiation
import { describe, it, expect, afterEach, afterAll } from 'vitest';
import type { TilePos } from '../../src/npc/base-types';
import {
  assignBedroom,
  getBedroom,
  removeBedroom,
  clearAllBedrooms,
} from '../../src/npc/sleep/assign';
import {
  initiateSleep,
  isSleeping,
  getSleepState,
  allSleeping,
  clearAllSleepStates,
} from '../../src/npc/sleep/sleep';

afterAll(() => {
  clearAllBedrooms();
  clearAllSleepStates();
});

describe('GAME-NPC-SLEEP-R001 — Bedroom assignment', () => {
  afterEach(() => {
    clearAllBedrooms();
  });

  it('should assign a bedroom to an NPC', () => {
    const assignment = assignBedroom('npc-1', { x: 10, y: 20 });
    expect(assignment.npcId).toBe('npc-1');
    expect(assignment.assigned).toBe(true);
    expect(assignment.bedroomId).toBe('bedroom-npc-1');

    const fetched = getBedroom('npc-1');
    expect(fetched!.location.x).toBe(10);
  });

  it('should return undefined for NPC without bedroom', () => {
    expect(getBedroom('npc-no-bed')).toBeUndefined();
  });

  it('should remove a bedroom assignment', () => {
    assignBedroom('npc-rm', { x: 5, y: 5 });
    removeBedroom('npc-rm');
    expect(getBedroom('npc-rm')).toBeUndefined();
  });

  it('should clear all bedrooms', () => {
    assignBedroom('npc-a', { x: 1, y: 1 });
    assignBedroom('npc-b', { x: 2, y: 2 });
    clearAllBedrooms();
    expect(getBedroom('npc-a')).toBeUndefined();
    expect(getBedroom('npc-b')).toBeUndefined();
  });
});

describe('GAME-NPC-SLEEP-R002 — Sleep initiation', () => {
  afterEach(() => {
    clearAllSleepStates();
  });

  it('should initiate sleep for an NPC', () => {
    const state = initiateSleep('npc-1', 10, 20, 60);
    expect(state.npcId).toBe('npc-1');
    expect(state.sleeping).toBe(true);
    expect(state.tiredness).toBe(60);

    expect(isSleeping('npc-1')).toBe(true);
  });

  it('should return default tiredness', () => {
    const state = initiateSleep('npc-default', 0, 0);
    expect(state.tiredness).toBe(50);
  });

  it('should return false for non-sleeping NPC', () => {
    expect(isSleeping('npc-awake')).toBe(false);
  });

  it('should list all sleeping NPCs', () => {
    initiateSleep('npc-a', 0, 0);
    initiateSleep('npc-b', 0, 0);

    expect(allSleeping()).toContain('npc-a');
    expect(allSleeping()).toContain('npc-b');
    expect(allSleeping()).not.toContain('npc-c');
  });

  it('should update lastSleepTime', () => {
    initiateSleep('npc-time', 5, 5, 30);
    const state = getSleepState('npc-time');
    expect(state!.lastSleepTime).toBeGreaterThan(0);
  });

  it('should update lastWakeTime on re-initiate', () => {
    initiateSleep('npc-wake', 0, 0, 50);
    const state1 = getSleepState('npc-wake');

    initiateSleep('npc-wake', 0, 0, 40);
    const state2 = getSleepState('npc-wake');
    // lastWakeTime should be approximately equal to the previous lastSleepTime
    // (may differ by 1ms due to timing)
    expect(Math.abs(state2!.lastWakeTime - state1!.lastSleepTime)).toBeLessThanOrEqual(1);
  });

  it('should update location', () => {
    initiateSleep('npc-loc', 100, 200, 50);
    const state = getSleepState('npc-loc');
    expect(state!.locationX).toBe(100);
    expect(state!.locationY).toBe(200);
  });
});
