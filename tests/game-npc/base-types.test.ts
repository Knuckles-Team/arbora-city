// GAME-NPC-BASE-ROUTINES-R001 — Core NPC registry and base types
import { describe, it, expect, beforeEach } from 'vitest';
import type { NpcState, TilePos } from '../../src/npc/base-types';
import { registerNpc, getNpc, updateNpcPosition, getAllNpcs, removeNpc } from '../../src/npc/index';

function createTestNpc(id: string, name: string): NpcState {
  return {
    id,
    name,
    position: { x: 0, y: 0 },
    facingAngle: 0,
    factionId: 'faction-default',
    alive: true,
    createdAt: Date.now(),
    lastUpdated: Date.now(),
    spawnConfig: {
      spawnType: 'static',
      tile: { x: 0, y: 0 },
      facingAngle: 0,
      minCount: 1,
      maxCount: 1,
      respawns: false,
      respawnDelayMs: 0,
    },
    task: null,
    routine: null,
    alertness: {
      level: 0,
      status: 'peaceful',
      lastThreatSeen: 0,
      lastHearthSound: 0,
      noiseSensitivity: 50,
      investigationActive: false,
      investigationTarget: null,
    },
    sleep: {
      sleeping: false,
      tiredness: 0,
      lastSleepTime: 0,
      sleepDurationMs: 0,
      locationX: 0,
      locationY: 0,
    },
    emotions: {
      state: 'calm',
      intensity: 0,
      durationMs: 0,
      lastChanged: Date.now(),
      transitions: [],
    },
    inventory: [],
    reputation: new Map(),
    memories: [],
    schedule: [],
    shoppingSession: null,
  };
}

describe('GAME-NPC-BASE-ROUTINES-R001 — NPC registry operations', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should register an NPC and retrieve it by id', async () => {
    const { registerNpc, getNpc, removeNpc } = await import('../../src/npc/index.ts');
    const npc = createTestNpc('npc-1', 'Guard Alpha');
    registerNpc(npc);

    const fetched = getNpc('npc-1');
    expect(fetched).toBeDefined();
    expect(fetched!.name).toBe('Guard Alpha');
    removeNpc('npc-1');
  });

  it('should throw when registering a duplicate NPC id', async () => {
    const { registerNpc, removeNpc } = await import('../../src/npc/index.ts');
    const npc = createTestNpc('npc-dup', 'Dup');
    registerNpc(npc);

    expect(() => registerNpc(npc)).toThrow("NPC with id 'npc-dup' is already registered");
    removeNpc('npc-dup');
  });

  it('should update an NPC position', async () => {
    const { registerNpc, updateNpcPosition, getNpc, removeNpc } = await import('../../src/npc/index.ts');
    const npc = createTestNpc('npc-pos', 'Pos');
    registerNpc(npc);

    const result = updateNpcPosition('npc-pos', { x: 10, y: 20 });
    expect(result.success).toBe(true);

    const updated = getNpc('npc-pos');
    expect(updated!.position.x).toBe(10);
    expect(updated!.position.y).toBe(20);
    removeNpc('npc-pos');
  });

  it('should return an error result for a non-existent NPC position update', async () => {
    const { updateNpcPosition } = await import('../../src/npc/index.ts');

    const result = updateNpcPosition('ghost', { x: 0, y: 0 });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('NPC_NOT_FOUND');
  });

  it('should list all registered NPCs', async () => {
    const { registerNpc, getAllNpcs, removeNpc } = await import('../../src/npc/index.ts');
    registerNpc(createTestNpc('a', 'A'));
    registerNpc(createTestNpc('b', 'B'));

    const all = getAllNpcs();
    expect(all).toHaveLength(2);
    expect(all.map(n => n.name)).toContain('A');
    expect(all.map(n => n.name)).toContain('B');
    removeNpc('a');
    removeNpc('b');
  });

  it('should remove an NPC and no longer find it', async () => {
    const { registerNpc, getNpc, removeNpc } = await import('../../src/npc/index.ts');
    registerNpc(createTestNpc('npc-rem', 'Rem'));
    expect(getNpc('npc-rem')).toBeDefined();

    const removed = removeNpc('npc-rem');
    expect(removed).toBe(true);
    expect(getNpc('npc-rem')).toBeUndefined();
  });

  it('should return false when removing a non-existent NPC', async () => {
    const { removeNpc } = await import('../../src/npc/index.ts');
    expect(removeNpc('nope')).toBe(false);
  });
});
