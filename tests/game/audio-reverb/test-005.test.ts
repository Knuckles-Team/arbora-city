// GAME-AUDIO-REVERB-T1005 — Test: Create reverb zone
// T-1005: Create a zone with specific reverb

import { describe, it, expect } from 'vitest';
import {
  createZone,
  getZoneAtPosition,
  removeZone,
  getAllZones,
  clearZones,
} from '../../../src/game/audio/reverb/zone.js';
import type { AudioPosition } from '../../../src/game/audio/types.js';

describe('T-1005: createZone', () => {
  it('should create a reverb zone', () => {
    clearZones();
    const pos: AudioPosition = { x: 0, y: 0, z: 0 };
    const zone = createZone('zone-1', pos, 10, 'hall');
    expect(zone.id).toBe('zone-1');
    expect(zone.radius).toBe(10);
    expect(zone.reverbType).toBe('hall');
    expect(zone.active).toBe(true);
  });
});

describe('T-1005: getZoneAtPosition', () => {
  beforeEach(() => clearZones());

  it('should find zone within radius', () => {
    const pos: AudioPosition = { x: 0, y: 0, z: 0 };
    createZone('zone-1', pos, 10, 'room');
    const check: AudioPosition = { x: 5, y: 0, z: 0 };
    const found = getZoneAtPosition(check);
    expect(found?.id).toBe('zone-1');
  });

  it('should not find zone outside radius', () => {
    const pos: AudioPosition = { x: 0, y: 0, z: 0 };
    createZone('zone-2', pos, 5, 'room');
    const check: AudioPosition = { x: 20, y: 0, z: 0 };
    const found = getZoneAtPosition(check);
    expect(found).toBeUndefined();
  });
});

describe('T-1005: removeZone', () => {
  it('should remove a zone', () => {
    clearZones();
    createZone('zone-3', { x: 0, y: 0, z: 0 }, 5, 'room');
    removeZone('zone-3');
    expect(getAllZones()).toHaveLength(0);
  });
});
