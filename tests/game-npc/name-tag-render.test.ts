// GAME-NPC-NAME-TAG-R001 — Name tag rendering
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-NAME-TAG-R001 — Render name tag', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should render a name tag for an NPC', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const info = renderNameTag('npc-1', 'Guard Commander', { x: 10, y: 20, z: 2.5 });
    expect(info.npcId).toBe('npc-1');
    expect(info.text).toBe('Guard Commander');
    expect(info.position).toEqual({ x: 10, y: 20, z: 2.5 });
  });

  it('should use default color and style', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const info = renderNameTag('npc-1', 'Test NPC', { x: 0, y: 0, z: 1 });
    expect(info.color).toBe('#ffffff');
    expect(info.backgroundColor).toBe('#00000080');
    expect(info.fontSize).toBe(14);
    expect(info.opacity).toBe(1);
    expect(info.visible).toBe(true);
  });

  it('should not mutate the input position object', async () => {
    const { renderNameTag } = await import('../../src/npc/name-tag/render.ts');
    const pos = { x: 5, y: 10, z: 2 };
    const original = { ...pos };
    renderNameTag('npc-1', 'Test', pos);
    expect(pos).toEqual(original);
  });

  it('should overwrite an existing name tag for the same NPC', async () => {
    const { renderNameTag, getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-1', 'Old Name', { x: 1, y: 1, z: 1 });
    renderNameTag('npc-1', 'New Name', { x: 2, y: 2, z: 2 });
    const info = getNameTagInfo('npc-1');
    expect(info?.text).toBe('New Name');
    expect(info?.position).toEqual({ x: 2, y: 2, z: 2 });
  });

  it('should render multiple name tags for different NPCs', async () => {
    const { renderNameTag, getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-a', 'Alice', { x: 1, y: 1, z: 1 });
    renderNameTag('npc-b', 'Bob', { x: 2, y: 2, z: 2 });
    renderNameTag('npc-c', 'Carol', { x: 3, y: 3, z: 3 });

    expect(getNameTagInfo('npc-a')?.text).toBe('Alice');
    expect(getNameTagInfo('npc-b')?.text).toBe('Bob');
    expect(getNameTagInfo('npc-c')?.text).toBe('Carol');
  });

  it('should get name tag info by NPC ID', async () => {
    const { renderNameTag, getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-info', 'Info NPC', { x: 0, y: 0, z: 0 });
    const info = getNameTagInfo('npc-info');
    expect(info).toBeDefined();
    expect(info?.text).toBe('Info NPC');
  });

  it('should return undefined for nonexistent NPC', async () => {
    const { getNameTagInfo } = await import('../../src/npc/name-tag/render.ts');
    const info = getNameTagInfo('npc-nonexistent');
    expect(info).toBeUndefined();
  });

  it('should remove a name tag', async () => {
    const { renderNameTag, removeNameTag } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-remove', 'To Remove', { x: 0, y: 0, z: 0 });
    const removed = removeNameTag('npc-remove');
    expect(removed).toBe(true);
  });

  it('should return false when removing nonexistent name tag', async () => {
    const { removeNameTag } = await import('../../src/npc/name-tag/render.ts');
    const removed = removeNameTag('npc-nonexistent');
    expect(removed).toBe(false);
  });

  it('should clear all name tags', async () => {
    const { renderNameTag, getNameTagInfo, clearAllNameTags } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-a', 'A', { x: 0, y: 0, z: 0 });
    renderNameTag('npc-b', 'B', { x: 1, y: 1, z: 1 });
    clearAllNameTags();
    expect(getNameTagInfo('npc-a')).toBeUndefined();
    expect(getNameTagInfo('npc-b')).toBeUndefined();
  });

  it('should return the render cache', async () => {
    const { renderNameTag, getRenderCache } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-cache', 'Cache NPC', { x: 0, y: 0, z: 0 });
    const cache = getRenderCache();
    expect(cache.has('npc-cache')).toBe(true);
    expect(cache.size).toBe(1);
  });

  it('should return empty cache when no name tags rendered', async () => {
    const { getRenderCache } = await import('../../src/npc/name-tag/render.ts');
    expect(getRenderCache().size).toBe(0);
  });

  it('should return a copy of the default name tag style', async () => {
    const { getNameTagStyle } = await import('../../src/npc/name-tag/render.ts');
    const style = getNameTagStyle();
    expect(style.fontFamily).toBe('sans-serif');
    expect(style.defaultFontSize).toBe(14);
    expect(style.defaultColor).toBe('#ffffff');
    expect(style.defaultBgColor).toBe('#00000080');
    expect(style.padding).toBe(4);
    expect(style.borderRadius).toBe(2);
    expect(style.shadowOffset).toBe(2);
  });

  it('should render all active NPCs', async () => {
    const { renderAll } = await import('../../src/npc/name-tag/render.ts');
    const npcs = [
      { id: 'npc-1', name: 'Guard', position: { x: 1, y: 1, z: 2.5 } },
      { id: 'npc-2', name: 'Civilian', position: { x: 2, y: 2, z: 2.5 } },
    ];
    const results = renderAll(npcs);
    expect(results.length).toBe(2);
    expect(results[0].text).toBe('Guard');
    expect(results[1].text).toBe('Civilian');
  });

  it('should clear previous tags when rendering all', async () => {
    const { renderNameTag, renderAll, getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-old', 'Old NPC', { x: 0, y: 0, z: 0 });
    const results = renderAll([{ id: 'npc-new', name: 'New', position: { x: 1, y: 1, z: 2.5 } }]);
    expect(results.length).toBe(1);
    expect(getNameTagInfo('npc-old')).toBeUndefined();
  });

  it('should set visible to true by default', async () => {
    const { renderNameTag, getNameTagInfo } =
      await import('../../src/npc/name-tag/render.ts');
    renderNameTag('npc-vis', 'Visible', { x: 0, y: 0, z: 0 });
    expect(getNameTagInfo('npc-vis')?.visible).toBe(true);
  });
});
