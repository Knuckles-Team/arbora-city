// GAME-NPC-NAME-TAG-R001
// GAME-NPC-NAME-TAG-R002
// GAME-NPC-NAME-TAG-R003
// GAME-NPC-NAME-TAG-R004

import { describe, it, expect } from 'vitest';
import { renderNameTag, removeNameTag, clearAllNameTags, getNameTagInfo, renderAll } from '../../../src/game/npc/name-tag/render.js';
import { cullNameTags, setMaxDistance, getMaxDistance } from '../../../src/game/npc/name-tag/cull.js';
import { customizeNameTag, getCustomizedStyle, getColorForFaction, applyStyle } from '../../../src/game/npc/name-tag/style.js';
import { trackPosition, getPosition, syncPositionToNameTag, removeTracking, clearTracked } from '../../../src/game/npc/name-tag/position.js';

describe('GAME-NPC-NAME-TAG-R001 — Name tag rendering', () => {
  beforeEach(() => clearAllNameTags());

  it('should render a name tag', () => {
    const info = renderNameTag('npc-1', 'Player One', { x: 10, y: 10, z: 5 });
    expect(info).toBeDefined();
    expect(info.npcId).toBe('npc-1');
    expect(info.text).toBe('Player One');
  });

  it('should get name tag info', () => {
    renderNameTag('npc-2', 'Player Two', { x: 20, y: 20, z: 5 });
    const info = getNameTagInfo('npc-2');
    expect(info?.text).toBe('Player Two');
  });

  it('should remove a name tag', () => {
    renderNameTag('npc-3', 'To Remove', { x: 0, y: 0, z: 5 });
    expect(removeNameTag('npc-3')).toBe(true);
    expect(getNameTagInfo('npc-3')).toBeUndefined();
  });

  it('should render all name tags', () => {
    const tags = renderAll([
      { id: 'npc-a', name: 'Alice', position: { x: 0, y: 0, z: 5 } },
      { id: 'npc-b', name: 'Bob', position: { x: 10, y: 10, z: 5 } },
    ]);
    expect(tags).toHaveLength(2);
  });
});

describe('GAME-NPC-NAME-TAG-R002 — Distance culling', () => {
  beforeEach(() => {
    renderNameTag('near', 'Near', { x: 2, y: 2, z: 5 });
    renderNameTag('far', 'Far', { x: 50, y: 50, z: 5 });
  });

  it('should cull distant name tags', () => {
    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 10);
    expect(culled).toContain('far');
  });

  it('should keep nearby name tags', () => {
    const culled = cullNameTags({ x: 0, y: 0, z: 0 }, 10);
    expect(culled).not.toContain('near');
  });

  it('should set max distance', () => {
    setMaxDistance(100);
    expect(getMaxDistance()).toBe(100);
  });
});

describe('GAME-NPC-NAME-TAG-R003 — Name tag styling', () => {
  it('should customize name tag style', () => {
    customizeNameTag('npc-style', { fontSize: 20, color: '#ff0000' });
    const style = getCustomizedStyle('npc-style');
    expect(style.fontSize).toBe(20);
    expect(style.color).toBe('#ff0000');
  });

  it('should get faction color', () => {
    expect(getColorForFaction('guard')).toBe('#4a90d9');
    expect(getColorForFaction('civilian')).toBe('#7cb342');
    expect(getColorForFaction('enemy')).toBe('#d32f2f');
    expect(getColorForFaction('unknown')).toBe('#ffffff');
  });

  it('should apply faction style', () => {
    const result = applyStyle('npc-faction', 'Guard NPC', 'guard');
    expect(result.color).toBe('#4a90d9');
  });
});

describe('GAME-NPC-NAME-TAG-R004 — Position tracking', () => {
  it('should track position', () => {
    trackPosition('npc-track', { x: 5, y: 10, z: 0 });
    const pos = getPosition('npc-track');
    expect(pos).toBeDefined();
    expect(pos?.x).toBe(5);
  });

  it('should remove tracking', () => {
    trackPosition('npc-remove', { x: 0, y: 0, z: 0 });
    expect(removeTracking('npc-remove')).toBe(true);
    expect(getPosition('npc-remove')).toBeUndefined();
  });

  it('should clear all tracked positions', () => {
    trackPosition('npc-a', { x: 0, y: 0, z: 0 });
    trackPosition('npc-b', { x: 1, y: 1, z: 0 });
    clearTracked();
    expect(getPosition('npc-a')).toBeUndefined();
  });
});
