// GAME-NPC-NAME-TAG-R002 — Distance culling for name tags
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-NAME-TAG-R002 — Distance culling', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should cull name tags beyond max distance', async () => {
    const { renderNameTag, clearAllNameTags } =
      await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags, getMaxDistance } =
      await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Close', { x: 0, y: 0, z: 0 });
    renderNameTag('npc-2', 'Far', { x: 50, y: 50, z: 50 });

    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, getMaxDistance());
    expect(culled).toContain('npc-2');
    expect(culled).not.toContain('npc-1');
  });

  it('should not cull name tags within max distance', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Close', { x: 0, y: 0, z: 0 });
    renderNameTag('npc-2', 'Near', { x: 10, y: 10, z: 10 });

    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(culled).toEqual([]);
  });

  it('should cull based on Euclidean distance', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Just inside', { x: 20, y: 0, z: 0 });
    renderNameTag('npc-2', 'Just outside', { x: 26, y: 0, z: 0 });

    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(culled).toContain('npc-2');
    expect(culled).not.toContain('npc-1');
  });

  it('should handle 3D distance with Z coordinate', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'High close', { x: 0, y: 0, z: 10 });
    renderNameTag('npc-2', 'High far', { x: 0, y: 0, z: 30 });

    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(culled).toContain('npc-2');
    expect(culled).not.toContain('npc-1');
  });

  it('should mark culled NPCs as not visible', async () => {
    const { renderNameTag, getRenderCache } =
      await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Far away', { x: 100, y: 0, z: 0 });
    renderNameTag('npc-2', 'Close', { x: 1, y: 0, z: 0 });

    cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    const cache = getRenderCache();
    expect(cache.get('npc-1')?.visible).toBe(false);
    expect(cache.get('npc-2')?.visible).toBe(true);
  });

  it('should mark non-culled NPCs as visible', async () => {
    const { renderNameTag, getRenderCache } =
      await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Close', { x: 5, y: 5, z: 5 });
    cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(getRenderCache().get('npc-1')?.visible).toBe(true);
  });

  it('should use player position offset in culling', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Off to side', { x: 30, y: 20, z: 0 });
    const culled = cullNameTags({ x: 25, y: 15, z: 0 }, 25);
    expect(culled).not.toContain('npc-1');
  });

  it('should handle zero distance NPC', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-on-player', 'Right here', { x: 0, y: 0, z: 0 });
    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(culled).not.toContain('npc-on-player');
  });

  it('should return empty array when no NPCs are culled', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Close', { x: 0, y: 0, z: 0 });
    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 100);
    expect(culled).toEqual([]);
  });

  it('should return empty array when no name tags rendered', async () => {
    const { cullNameTags } = await import('../../src/npc/name-tag/cull.ts');
    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 25);
    expect(culled).toEqual([]);
  });
});

describe('GAME-NPC-NAME-TAG-R002 — Max distance config', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should set and get max distance', async () => {
    const { setMaxDistance, getMaxDistance } =
      await import('../../src/npc/name-tag/cull.ts');
    setMaxDistance(50);
    expect(getMaxDistance()).toBe(50);
  });

  it('should clamp max distance to at least 1', async () => {
    const { setMaxDistance, getMaxDistance } =
      await import('../../src/npc/name-tag/cull.ts');
    setMaxDistance(0);
    expect(getMaxDistance()).toBe(1);

    setMaxDistance(-5);
    expect(getMaxDistance()).toBe(1);
  });

  it('should use default max distance (25)', async () => {
    const { getMaxDistance } = await import('../../src/npc/name-tag/cull.ts');
    expect(getMaxDistance()).toBe(25);
  });

  it('should allow large max distance values', async () => {
    const { setMaxDistance, getMaxDistance } =
      await import('../../src/npc/name-tag/cull.ts');
    setMaxDistance(1000);
    expect(getMaxDistance()).toBe(1000);
  });

  it('should use the current max distance in cullNameTags', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const { cullNameTags, setMaxDistance } =
      await import('../../src/npc/name-tag/cull.ts');
    renderNameTag('npc-1', 'Mid distance', { x: 30, y: 0, z: 0 });

    setMaxDistance(30);
    const culled1 = cullNameTags({ x: 0, y: 0, z: 0 });
    expect(culled1).not.toContain('npc-1');

    setMaxDistance(25);
    const culled2 = cullNameTags({ x: 0, y: 0, z: 0 });
    expect(culled2).toContain('npc-1');
  });

  it('should return a number from getMaxDistance', async () => {
    const { getMaxDistance } = await import('../../src/npc/name-tag/cull.ts');
    const dist = getMaxDistance();
    expect(typeof dist).toBe('number');
    expect(dist).toBeGreaterThan(0);
  });
});
