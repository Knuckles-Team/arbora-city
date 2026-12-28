// spec: CITY-NPC-R003.3
// GAME-AI-PERCEPTION-T1003
// T-1003: Set perception range — Range set

import { describe, it, expect } from 'vitest';
import { setPerceptionRange, isInPerceptionRange } from '../../../src/game/ai/ai/perception/range.js';

describe('T-1003: setPerceptionRange', () => {
  it('should clamp visual range to valid bounds', () => {
    const config = setPerceptionRange('npc-1', 0, 50);
    expect(config.visualRange).toBe(1);
  });

  it('should clamp visual range to max', () => {
    const config = setPerceptionRange('npc-1', 500, 50);
    expect(config.visualRange).toBe(200);
  });

  it('should clamp auditory range to max', () => {
    const config = setPerceptionRange('npc-1', 100, 500);
    expect(config.auditoryRange).toBe(300);
  });

  it('should accept valid ranges', () => {
    const config = setPerceptionRange('npc-1', 30, 60);
    expect(config.visualRange).toBe(30);
    expect(config.auditoryRange).toBe(60);
  });

  it('should include default FOV', () => {
    const config = setPerceptionRange('npc-1', 30, 60);
    expect(config.fov).toBe(60);
  });
});

describe('T-1003: isInPerceptionRange', () => {
  it('should return true for positions within range', () => {
    expect(isInPerceptionRange({ x: 0, z: 0 }, { x: 5, z: 5 }, 10)).toBe(true);
  });

  it('should return false for positions outside range', () => {
    expect(isInPerceptionRange({ x: 0, z: 0 }, { x: 20, z: 20 }, 10)).toBe(false);
  });
});
