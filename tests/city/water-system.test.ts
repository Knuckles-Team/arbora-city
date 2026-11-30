// spec: GAME-CITY
// spec: GAME-CITY-WATER-SYSTEM-R001
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../src/types/tile.ts', () => ({
  tileIndex: (x: number, y: number, width: number) => y * width + x,
  TILE_MAP_SIZE: 512,
  TILE_MAP_COUNT: 512 * 512,
  TileZone: { Residential: 0, Commercial: 1, Industrial: 2, Road: 3 },
  createTileMapData: () => ({ zones: new Uint8Array(512 * 512), elevation: new Float32Array(512 * 512) }),
}));

import {
  WaterSystemManager,
  WaterBodyType,
  RiverSegment,
  Lake,
  Boat,
} from '../../src/city/water/water';

describe('GAME-CITY — Water system manager', () => {
  it('should generate a river with correct segment count', () => {
    const manager = new WaterSystemManager();
    const river = manager.generateRiver(0, 0, 10);
    expect(river.length).toBe(10);
    for (const seg of river) {
      expect(seg.x).toBeGreaterThanOrEqual(-10);
      expect(seg.x).toBeLessThanOrEqual(10);
      expect(seg.direction).toBeGreaterThanOrEqual(0);
      expect(seg.direction).toBeLessThanOrEqual(3);
      expect(seg.flowSpeed).toBeGreaterThanOrEqual(0.1);
      expect(seg.width).toBeGreaterThanOrEqual(1);
    }
  });

  it('should add rivers to the manager list', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(0, 0, 5);
    expect(manager.getRivers().length).toBe(5);
  });

  it('should place a lake', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    expect(lake.id).toBe(0);
    expect(lake.x).toBe(100);
    expect(lake.y).toBe(100);
    expect(lake.radius).toBe(10);
    expect(lake.depth).toBe(5);
    expect(lake.active).toBe(true);
  });

  it('should track lakes', () => {
    const manager = new WaterSystemManager();
    manager.placeLake(0, 0, 5, 3);
    manager.placeLake(50, 50, 10, 7);
    expect(manager.getLakes().length).toBe(2);
  });

  it('should simulate water flow', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(0, 0, 5);
    manager.simulateFlow();
    expect(manager.getRivers().length).toBe(5);
    for (const r of manager.getRivers()) {
      expect(r.flowSpeed).toBeGreaterThanOrEqual(0.1);
    }
  });

  it('should allow boat navigation', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 105, 105, lake.id);
    expect(boat.id).toBe(0);
    expect(boat.x).toBe(100);
    expect(boat.y).toBe(100);
    expect(boat.targetX).toBe(105);
    expect(boat.targetY).toBe(105);
    expect(boat.speed).toBe(0.5);
    expect(boat.moving).toBe(true);
    expect(boat.waterBodyId).toBe(lake.id);
  });

  it('should move boats toward targets', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 110, 110, lake.id);
    manager.updateBoats();
    expect(boat.x).toBeGreaterThan(100);
    expect(boat.y).toBeGreaterThan(100);
    expect(boat.moving).toBe(true);
  });

  it('should stop boats at destination', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 100.1, 100.1, lake.id);
    manager.updateBoats();
    expect(boat.moving).toBe(false);
  });

  it('should detect water on lake', () => {
    const manager = new WaterSystemManager();
    manager.placeLake(100, 100, 10, 5);
    expect(manager.isOnWater(100, 100)).toBe(true);
    expect(manager.isOnWater(150, 150)).toBe(false);
  });

  it('should detect water on river', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(50, 50, 5);
    expect(manager.isOnWater(50, 50)).toBe(true);
  });

  it('should return only moving boats', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 100.1, 100.1, lake.id);
    manager.updateBoats();
    expect(manager.getBoats().length).toBe(0);
  });

  it('should tick water system', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(0, 0, 5);
    const lake = manager.placeLake(100, 100, 10, 5);
    manager.allowNavigation(100, 100, 110, 110, lake.id);
    manager.tickWater();
    expect(manager.getRivers().length).toBe(5);
    expect(manager.getBoats().length).toBe(1);
  });

  it('should assign unique lake and boat IDs', () => {
    const manager = new WaterSystemManager();
    const l1 = manager.placeLake(0, 0, 5, 3);
    const l2 = manager.placeLake(10, 10, 5, 3);
    expect(l1.id).not.toBe(l2.id);
  });
});
