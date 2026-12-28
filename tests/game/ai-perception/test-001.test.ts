// spec: CITY-NPC-R003.1
// GAME-AI-PERCEPTION-T1001
// T-1001: Detect player visually — Player detected

import { describe, it, expect } from 'vitest';
import { detectPlayerVisually, getAllVisibleEntities, type DetectableEntity } from '../../../src/game/ai/ai/perception/visual.js';

describe('T-1001: detectPlayerVisually', () => {
  it('should detect player within range and FOV', () => {
    const playerPos = { x: 5, y: 0, z: 10 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerVisually(npcPos, playerPos, 90, 50)).toBe(true);
  });

  it('should not detect player outside range', () => {
    const playerPos = { x: 0, y: 0, z: 100 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerVisually(npcPos, playerPos, 90, 50)).toBe(false);
  });

  it('should not detect player outside FOV', () => {
    const playerPos = { x: -50, y: 0, z: 1 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerVisually(npcPos, playerPos, 30, 100)).toBe(false);
  });

  it('should detect player in front of NPC', () => {
    const playerPos = { x: 0, y: 0, z: 10 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerVisually(npcPos, playerPos, 60, 50)).toBe(true);
  });
});

describe('T-1001: getAllVisibleEntities', () => {
  it('should filter out obstacles', () => {
    const entities: DetectableEntity[] = [
      { id: 'p1', position: { x: 5, y: 0, z: 5 }, size: 1, type: 'player' },
      { id: 'o1', position: { x: 3, y: 0, z: 3 }, size: 1, type: 'obstacle' },
    ];
    const visible = getAllVisibleEntities({ x: 0, y: 0, z: 0 }, entities, 90, 20);
    expect(visible).toHaveLength(1);
    expect(visible[0].id).toBe('p1');
  });
});
