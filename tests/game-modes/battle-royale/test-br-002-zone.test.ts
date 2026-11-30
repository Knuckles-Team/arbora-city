// GAME-MODES-BATTLE-ROYALE — Battle royale zone management
// spec: GAME-MODES-BATTLE-ROYALE-R002
import { describe, it, expect, beforeEach } from 'vitest';
import {
  spawnZone,
  getCurrentZone,
  getDefaultZone,
  isInsideZone,
  startBRMatch,
  resetBRMatch,
} from '../../../src/modes/battle-royale';

describe('GAME-MODES-BATTLE-ROYALE-R002 — Battle royale zone spawning', () => {
  beforeEach(() => {
    resetBRMatch();
  });

  it('should spawn a zone at the given center and radius', () => {
    spawnZone({ x: 100, y: 0, z: 200 }, 500);
    const zone = getCurrentZone();
    expect(zone.center.x).toBe(100);
    expect(zone.center.z).toBe(200);
    expect(zone.radius).toBe(500);
    expect(zone.shrinkPhase).toBe('initial');
  });

  it('should get the current zone after spawning', () => {
    spawnZone({ x: 50, y: 0, z: 50 }, 300);
    const zone = getCurrentZone();
    expect(zone).toBeDefined();
    expect(zone.radius).toBe(300);
  });

  it('should return the default zone based on settings', () => {
    startBRMatch({ initialZoneRadius: 1000 });
    const zone = getDefaultZone();
    expect(zone.center.x).toBe(0);
    expect(zone.center.z).toBe(0);
    expect(zone.radius).toBe(1000);
    expect(zone.shrinkPhase).toBe('initial');
  });

  it('should check if a position is inside the zone', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 100);
    expect(isInsideZone({ x: 0, y: 0, z: 0 })).toBe(true);
    expect(isInsideZone({ x: 50, y: 0, z: 50 })).toBe(true);
  });

  it('should return false for positions outside the zone', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 50);
    expect(isInsideZone({ x: 100, y: 0, z: 100 })).toBe(false);
  });

  it('should calculate distance correctly for boundary positions', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 10);
    // At exactly the boundary (distance = 10)
    expect(isInsideZone({ x: 10, y: 0, z: 0 })).toBe(true);
    // Just past the boundary
    expect(isInsideZone({ x: 11, y: 0, z: 0 })).toBe(false);
  });

  it('should handle diagonal positions', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 100);
    // Diagonal position: distance = sqrt(50^2 + 50^2) = ~70.7
    expect(isInsideZone({ x: 50, y: 0, z: 50 })).toBe(true);
    // Diagonal past boundary: distance ~ 75
    expect(isInsideZone({ x: 60, y: 0, z: 60 })).toBe(true);
  });

  it('should update zone when spawning a new one', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 500);
    expect(getCurrentZone().radius).toBe(500);

    spawnZone({ x: 200, y: 0, z: 200 }, 200);
    expect(getCurrentZone().center.x).toBe(200);
    expect(getCurrentZone().center.z).toBe(200);
    expect(getCurrentZone().radius).toBe(200);
  });

  it('should check a large zone boundary', () => {
    spawnZone({ x: 0, y: 0, z: 0 }, 500);
    expect(isInsideZone({ x: -500, y: 0, z: 0 })).toBe(true);
    expect(isInsideZone({ x: 0, y: 0, z: 500 })).toBe(true);
    expect(isInsideZone({ x: -501, y: 0, z: 0 })).toBe(false);
  });
});
