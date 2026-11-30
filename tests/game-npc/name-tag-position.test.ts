// GAME-NPC-NAME-TAG-R004 — Track NPC position for name tag placement
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-NAME-TAG-R004 — Position tracking', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should track an NPC position', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 10, y: 20, z: 5 });
    const retrieved = getPosition('npc-1');
    expect(retrieved).toBeDefined();
    expect(retrieved?.x).toBe(10);
    expect(retrieved?.y).toBe(20);
    expect(retrieved?.z).toBe(5);
  });

  it('should store a copy of the position', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    const pos = { x: 1, y: 2, z: 3 };
    trackPosition('npc-1', pos);
    pos.x = 999;
    expect(getPosition('npc-1')?.x).toBe(1);
  });

  it('should return undefined for a nonexistent NPC', async () => {
    const { getPosition } = await import('../../src/npc/name-tag/position.ts');
    expect(getPosition('npc-nonexistent')).toBeUndefined();
  });

  it('should update position for already tracked NPC', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 0, y: 0, z: 0 });
    trackPosition('npc-1', { x: 10, y: 20, z: 30 });
    const pos = getPosition('npc-1');
    expect(pos?.x).toBe(10);
    expect(pos?.y).toBe(20);
    expect(pos?.z).toBe(30);
  });

  it('should track multiple NPCs independently', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-a', { x: 1, y: 1, z: 1 });
    trackPosition('npc-b', { x: 2, y: 2, z: 2 });
    trackPosition('npc-c', { x: 3, y: 3, z: 3 });

    expect(getPosition('npc-a')?.x).toBe(1);
    expect(getPosition('npc-b')?.x).toBe(2);
    expect(getPosition('npc-c')?.x).toBe(3);
  });

  it('should get all tracked positions', async () => {
    const { trackPosition, getAllTracked } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 1, y: 1, z: 1 });
    trackPosition('npc-2', { x: 2, y: 2, z: 2 });
    const all = getAllTracked();
    expect(all.size).toBe(2);
    expect(all.has('npc-1')).toBe(true);
    expect(all.has('npc-2')).toBe(true);
  });

  it('should return a copy of the tracked map', async () => {
    const { trackPosition, getAllTracked } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 1, y: 1, z: 1 });
    const all1 = getAllTracked();
    const all2 = getAllTracked();
    all1.clear();
    expect(all2.size).toBe(1);
  });

  it('should remove tracking for an NPC', async () => {
    const { trackPosition, getPosition, removeTracking } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 5, y: 5, z: 5 });
    const removed = removeTracking('npc-1');
    expect(removed).toBe(true);
    expect(getPosition('npc-1')).toBeUndefined();
  });

  it('should return true when removing nonexistent NPC', async () => {
    const { removeTracking } = await import('../../src/npc/name-tag/position.ts');
    expect(removeTracking('npc-nonexistent')).toBe(true);
  });

  it('should clear all tracked positions', async () => {
    const { trackPosition, getAllTracked, clearTracked } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-1', { x: 1, y: 1, z: 1 });
    trackPosition('npc-2', { x: 2, y: 2, z: 2 });
    clearTracked();
    expect(getAllTracked().size).toBe(0);
  });

  it('should handle position with all zero coordinates', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-origin', { x: 0, y: 0, z: 0 });
    const pos = getPosition('npc-origin');
    expect(pos?.x).toBe(0);
    expect(pos?.y).toBe(0);
    expect(pos?.z).toBe(0);
  });

  it('should handle large position values', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-big', { x: 99999, y: -99999, z: 50000 });
    const pos = getPosition('npc-big');
    expect(pos?.x).toBe(99999);
    expect(pos?.y).toBe(-99999);
    expect(pos?.z).toBe(50000);
  });

  it('should handle negative position values', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    trackPosition('npc-neg', { x: -10, y: -20, z: -5 });
    const pos = getPosition('npc-neg');
    expect(pos?.x).toBe(-10);
    expect(pos?.y).toBe(-20);
    expect(pos?.z).toBe(-5);
  });
});

describe('GAME-NPC-NAME-TAG-R004 — Sync position to name tag', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should create a name tag with position offset by 2.5 on Z', async () => {
    const { trackPosition } =
      await import('../../src/npc/name-tag/position.ts');
    const { syncPositionToNameTag } =
      await import('../../src/npc/name-tag/position.ts');
    const { getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    trackPosition('npc-1', { x: 10, y: 20, z: 30 });
    syncPositionToNameTag('npc-1', 'Guard');

    const info = getNameTagInfo('npc-1');
    expect(info).toBeDefined();
    expect(info?.text).toBe('Guard');
    expect(info?.position.x).toBe(10);
    expect(info?.position.y).toBe(20);
    expect(info?.position.z).toBeCloseTo(32.5, 2);
  });

  it('should not render name tag when position not tracked', async () => {
    const { syncPositionToNameTag } =
      await import('../../src/npc/name-tag/position.ts');
    const { getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    syncPositionToNameTag('npc-nonexistent', 'Ghost');
    expect(getNameTagInfo('npc-nonexistent')).toBeUndefined();
  });

  it('should handle zero-position NPC', async () => {
    const { trackPosition } =
      await import('../../src/npc/name-tag/position.ts');
    const { syncPositionToNameTag } =
      await import('../../src/npc/name-tag/position.ts');
    const { getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    trackPosition('npc-origin', { x: 0, y: 0, z: 0 });
    syncPositionToNameTag('npc-origin', 'Zero');
    expect(getNameTagInfo('npc-origin')?.position.z).toBeCloseTo(2.5, 2);
  });

  it('should not affect existing tracked position', async () => {
    const { trackPosition, getPosition } =
      await import('../../src/npc/name-tag/position.ts');
    const { syncPositionToNameTag } =
      await import('../../src/npc/name-tag/position.ts');
    const originalPos = { x: 10, y: 20, z: 30 };
    trackPosition('npc-1', originalPos);
    syncPositionToNameTag('npc-1', 'Synced');
    const pos = getPosition('npc-1');
    expect(pos?.x).toBe(10);
    expect(pos?.y).toBe(20);
    expect(pos?.z).toBe(30);
  });

  it('should work with different names', async () => {
    const { trackPosition } =
      await import('../../src/npc/name-tag/position.ts');
    const { syncPositionToNameTag } =
      await import('../../src/npc/name-tag/position.ts');
    const { getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    trackPosition('npc-1', { x: 1, y: 2, z: 3 });
    syncPositionToNameTag('npc-1', 'Captain');
    expect(getNameTagInfo('npc-1')?.text).toBe('Captain');
  });
});
