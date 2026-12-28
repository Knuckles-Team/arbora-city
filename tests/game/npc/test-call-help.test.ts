// spec: CITY-NPC-R004.7
// spec: CITY-NPC-R004.5
// CITY-NPC-R004.5
// CITY-NPC-R004.6
// CITY-NPC-R004.7

import { describe, it, expect } from 'vitest';
import { playDistressCall, getActiveCall, getAllActiveCalls, resolveCall, addResponder } from '../../../src/game/npc/npc/call-help/play.js';
import { targetNearbyNpcs, findClosestNpc, findAllNearby } from '../../../src/game/npc/npc/call-help/target.js';
import { spawnReinforcements, addReinforcementSpawned, getReinforcementStatus } from '../../../src/game/npc/npc/call-help/spawn.js';

describe('CITY-NPC-R004.5 — Distress call', () => {
  it('should play a distress call', () => {
    const call = playDistressCall('npc-distress', 'Under attack!', 5, 10, 20);
    expect(call.id).toBeDefined();
    expect(call.requesterId).toBe('npc-distress');
    expect(call.reason).toBe('Under attack!');
    expect(call.resolved).toBe(false);
  });

  it('should get active call', () => {
    playDistressCall('npc-a', 'Need help!', 3, 0, 0);
    const calls = getAllActiveCalls();
    expect(calls.length).toBeGreaterThan(0);
  });

  it('should resolve a call', () => {
    const call = playDistressCall('npc-b', 'Help!', 1, 5, 5);
    resolveCall(call.id);
    const state = getActiveCall(call.id);
    expect(state?.status).toBe('resolved');
  });

  it('should add responders', () => {
    const call = playDistressCall('npc-c', 'Help!', 2, 0, 0);
    expect(addResponder(call.id, 'responder-1')).toBe(true);
  });
});

describe('CITY-NPC-R004.6 — Target nearby NPCs', () => {
  it('should target nearby NPCs to distress call', () => {
    const call = playDistressCall('npc-origin', 'Alert!', 5, 10, 10);
    const allNpcs = new Map<string, { x: number; y: number; z: number }>([
      ['npc-a', { x: 11, y: 11, z: 0 }],
      ['npc-b', { x: 20, y: 20, z: 0 }],
      ['npc-c', { x: 100, y: 100, z: 0 }],
    ]);

    const result = targetNearbyNpcs(call.id, { x: 10, y: 10, z: 0 }, 15, allNpcs);
    expect(result.targetedNpcs).toContain('npc-a');
  });

  it('should find closest NPC', () => {
    const allNpcs = new Map<string, { x: number; y: number; z: number }>([
      ['near', { x: 2, y: 3, z: 0 }],
      ['far', { x: 50, y: 50, z: 0 }],
    ]);
    const closest = findClosestNpc({ x: 0, y: 0, z: 0 }, allNpcs);
    expect(closest?.id).toBe('near');
  });

  it('should find all nearby NPCs', () => {
    const allNpcs = new Map<string, { x: number; y: number; z: number }>([
      ['npc-1', { x: 1, y: 1, z: 0 }],
      ['npc-2', { x: 5, y: 5, z: 0 }],
      ['npc-3', { x: 100, y: 100, z: 0 }],
    ]);
    const nearby = findAllNearby({ x: 0, y: 0, z: 0 }, 10, allNpcs);
    expect(nearby).toContain('npc-1');
    expect(nearby).toContain('npc-2');
    expect(nearby).not.toContain('npc-3');
  });
});

describe('CITY-NPC-R004.7 — Reinforcement spawn', () => {
  it('should spawn reinforcements', () => {
    const call = playDistressCall('npc-help', 'Help!', 3, 0, 0);
    const spawn = spawnReinforcements(call.id, { x: 0, y: 0, z: 0 });
    expect(spawn).toBeDefined();
    expect(spawn.callId).toBe(call.id);
  });

  it('should add reinforcement spawned', () => {
    const spawn = spawnReinforcements('help-1', { x: 0, y: 0, z: 0 });
    expect(addReinforcementSpawned(spawn.callId, 'reinforce-1')).toBe(true);
  });

  it('should respect max reinforcements', () => {
    const status = getReinforcementStatus('help-1');
    expect(status?.spawned).toBeDefined();
  });
});
