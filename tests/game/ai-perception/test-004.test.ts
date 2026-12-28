// spec: CITY-NPC-R003.4
// GAME-AI-PERCEPTION-T1004
// T-1004: Check line of sight — LOS determined

import { describe, it, expect } from 'vitest';
import { checkLineOfSight } from '../../../src/game/ai/ai/perception/los.js';

describe('T-1004: checkLineOfSight', () => {
  it('should return true when no obstacles', () => {
    const result = checkLineOfSight(
      { x: 0, y: 0, z: 0 },
      { x: 10, y: 0, z: 0 },
      [],
    );
    expect(result.hasLineOfSight).toBe(true);
  });

  it('should return false when obstacle blocks', () => {
    const result = checkLineOfSight(
      { x: 0, y: 0, z: 0 },
      { x: 10, y: 0, z: 0 },
      [{ id: 'wall', position: { x: 5, y: 0, z: 0 }, radius: 2 }],
    );
    expect(result.hasLineOfSight).toBe(false);
    expect(result.blockedBy).toBe('wall');
  });

  it('should allow when obstacle is off the line', () => {
    const result = checkLineOfSight(
      { x: 0, y: 0, z: 0 },
      { x: 10, y: 0, z: 0 },
      [{ id: 'wall', position: { x: 5, y: 10, z: 0 }, radius: 2 }],
    );
    expect(result.hasLineOfSight).toBe(true);
  });

  it('should return true for same position', () => {
    const result = checkLineOfSight(
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      [],
    );
    expect(result.hasLineOfSight).toBe(true);
  });
});
