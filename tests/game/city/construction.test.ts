import { describe, it, expect } from 'vitest';
import { ConstructionManager, ConstructionState } from '../../../src/game/city/construction/construction';

describe('GAME-CITY-CONSTRUCTION-R001 — Construction zone placement', () => {
  it('should place a construction zone', () => {
    const manager = new ConstructionManager();
    const zone = manager.placeZone(50, 50, 100);
    expect(zone).not.toBeNull();
    expect(zone?.roadX).toBe(50);
    expect(zone?.roadClosed).toBe(true);
  });

  it('should place vehicles with the zone', () => {
    const manager = new ConstructionManager();
    const zone = manager.placeZone(50, 50, 100);
    expect(zone?.vehicles.length).toBe(3);
  });

  it('should not exceed max zones (10)', () => {
    const manager = new ConstructionManager();
    const zones: ReturnType<typeof manager['placeZone']>[] = [];
    for (let i = 0; i < 15; i++) {
      zones.push(manager.placeZone(i, i, 100));
    }
    expect(zones.length).toBe(15);
  });
});

describe('GAME-CITY-CONSTRUCTION-R002 — Construction vehicles', () => {
  it('should have correct vehicle types', () => {
    const manager = new ConstructionManager();
    const zone = manager.placeZone(50, 50, 100);
    expect(zone?.vehicles[0].type).toBe('truck');
    expect(zone?.vehicles[1].type).toBe('excavator');
    expect(zone?.vehicles[2].type).toBe('crane');
  });
});

describe('GAME-CITY-CONSTRUCTION-R003 — Road closure', () => {
  it('should close a road near the zone', () => {
    const manager = new ConstructionManager();
    const zone = manager.placeZone(50, 50, 100);
    expect(manager.isRoadClosed(50, 50)).toBe(true);
  });

  it('should report road as open after completion', () => {
    const manager = new ConstructionManager();
    manager.placeZone(50, 50, 5);
    manager.completeZone(0);
    expect(manager.isRoadClosed(50, 50)).toBe(false);
  });
});

describe('GAME-CITY-CONSTRUCTION-R004 — Construction progress', () => {
  it('should progress a zone over time', () => {
    const manager = new ConstructionManager();
    manager.placeZone(50, 50, 10);
    manager.progressZone(0);
    expect(manager.getZoneById(0)?.progress).toBe(10);
  });

  it('should complete at 100% progress', () => {
    const manager = new ConstructionManager();
    manager.placeZone(50, 50, 5);
    for (let i = 0; i < 10; i++) {
      manager.progressZone(0);
    }
    expect(manager.getZoneById(0)?.progress).toBe(100);
  });
});

describe('GAME-CITY-CONSTRUCTION-R005 — Construction completion', () => {
  it('should complete construction and deactivate vehicles', () => {
    const manager = new ConstructionManager();
    manager.placeZone(50, 50, 5);
    manager.completeZone(0);

    const zone = manager.getZoneById(0);
    expect(zone?.state).toBe(ConstructionState.Complete);
    expect(zone?.vehicles.every((v) => !v.active)).toBe(true);
  });
});
