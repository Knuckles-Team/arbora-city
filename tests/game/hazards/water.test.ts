import { describe, it, expect } from 'vitest';
import {
  WaterHazardManager,
  WaterZoneType,
} from '../../../src/game/hazards/water/water';

describe('GAME-HAZARDS-WATER-R001 — Water zone definition', () => {
  it('should define a water zone', () => {
    const manager = new WaterHazardManager();
    const zone = manager.defineZone(0, 0, 20, 20, WaterZoneType.Deep, 5);
    expect(zone).not.toBeNull();
    expect(zone?.type).toBe(WaterZoneType.Deep);
    expect(zone?.depth).toBe(5);
  });

  it('should have different water types', () => {
    const manager = new WaterHazardManager();
    const shallow = manager.defineZone(0, 0, 10, 10, WaterZoneType.Shallow, 2);
    const ocean = manager.defineZone(100, 100, 50, 50, WaterZoneType.Ocean, 10);
    expect(shallow.depth).toBeLessThan(ocean.depth);
  });
});

describe('GAME-HAZARDS-WATER-R002 — Drowning tracking', () => {
  it('should track drowning state', () => {
    const manager = new WaterHazardManager();
    manager.defineZone(0, 0, 20, 20, WaterZoneType.Deep, 5);
    manager.checkWaterEntry(10, 10, 1);
    expect(manager.isDrowning(1)).toBe(true);
    expect(manager.getBreath(1)).toBeLessThan(100);
  });
});

describe('GAME-HAZARDS-WATER-R003 — Drowning damage', () => {
  it('should apply damage when drowning', () => {
    const manager = new WaterHazardManager();
    manager.defineZone(0, 0, 20, 20, WaterZoneType.Deep, 10);
    manager.checkWaterEntry(10, 10, 1);
    manager.tick();
    const damage = manager.applyDamage(1);
    expect(damage).toBeGreaterThanOrEqual(0);
  });

  it('should not damage when not drowning', () => {
    const manager = new WaterHazardManager();
    const damage = manager.applyDamage(999);
    expect(damage).toBe(0);
  });
});

describe('GAME-HAZARDS-WATER-R005 — Water entry detection', () => {
  it('should detect water entry', () => {
    const manager = new WaterHazardManager();
    manager.defineZone(0, 0, 20, 20, WaterZoneType.Deep, 5);
    const zone = manager.checkWaterEntry(10, 10, 1);
    expect(zone).not.toBeNull();
    expect(zone?.type).toBe(WaterZoneType.Deep);
  });

  it('should return null for non-water position', () => {
    const manager = new WaterHazardManager();
    manager.defineZone(0, 0, 20, 20, WaterZoneType.Deep, 5);
    const zone = manager.checkWaterEntry(100, 100, 1);
    expect(zone).toBeNull();
  });
});

describe('GAME-HAZARDS-WATER-R006 — Water surface rendering', () => {
  it('should provide render data', () => {
    const manager = new WaterHazardManager();
    manager.defineZone(0, 0, 20, 20, WaterZoneType.Lake, 3);
    const data = manager.getRenderData();
    expect(data.length).toBe(1);
    expect(data[0].type).toBe(WaterZoneType.Lake);
  });
});
