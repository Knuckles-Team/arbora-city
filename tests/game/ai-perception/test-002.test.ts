// spec: CITY-NPC-R003.2
// GAME-AI-PERCEPTION-T1002
// T-1002: Detect player auditorily — Player detected

import { describe, it, expect } from 'vitest';
import { detectPlayerAuditorily, findLoudestSound, type SoundEvent } from '../../../src/game/ai/ai/perception/auditory.js';

describe('T-1002: detectPlayerAuditorily', () => {
  it('should detect sound within hearing radius', () => {
    const sound: SoundEvent = { id: 's1', position: { x: 5, y: 0, z: 5 }, volume: 1.0, type: 'footstep', decayRate: 0.5 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerAuditorily(npcPos, sound, 50, 0.9)).toBe(true);
  });

  it('should not detect sound outside hearing radius', () => {
    const sound: SoundEvent = { id: 's1', position: { x: 5, y: 0, z: 50 }, volume: 0.5, type: 'footstep', decayRate: 0.5 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerAuditorily(npcPos, sound, 10, 0.9)).toBe(false);
  });

  it('should detect louder sounds at greater distance', () => {
    const sound: SoundEvent = { id: 's1', position: { x: 20, y: 0, z: 20 }, volume: 2.0, type: 'gunshot', decayRate: 0.3 };
    const npcPos = { x: 0, y: 0, z: 0 };
    expect(detectPlayerAuditorily(npcPos, sound, 50, 0.9)).toBe(true);
  });
});

describe('T-1002: findLoudestSound', () => {
  it('should return the loudest sound', () => {
    const sounds: SoundEvent[] = [
      { id: 's1', position: { x: 0, y: 0, z: 0 }, volume: 0.5, type: 'footstep', decayRate: 0.5 },
      { id: 's2', position: { x: 0, y: 0, z: 0 }, volume: 1.0, type: 'gunshot', decayRate: 0.3 },
    ];
    const loudest = findLoudestSound({ x: 0, y: 0, z: 0 }, sounds, 100, 0.9);
    expect(loudest?.id).toBe('s2');
  });
});
