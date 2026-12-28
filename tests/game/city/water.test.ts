// spec: CITY-WORLD-R119.9
// spec: CITY-WORLD-R119.11
import { describe, it, expect } from 'vitest';
import { WaterSystemManager } from '../../../src/game/city/city/water/water.js';

describe('CITY-WORLD-R119.8 — River generation', () => {
  it('should generate a river', () => {
    const manager = new WaterSystemManager();
    const river = manager.generateRiver(0, 0, 10);
    expect(river.length).toBe(10);
  });

  it('should create connected segments', () => {
    const manager = new WaterSystemManager();
    const river = manager.generateRiver(0, 0, 5);
    expect(river.length).toBe(5);
  });
});

describe('CITY-WORLD-R119.8 — Lake placement', () => {
  it('should place a lake', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    expect(lake).not.toBeNull();
    expect(lake?.depth).toBe(5);
    expect(lake?.active).toBe(true);
  });
});

describe('CITY-WORLD-R119.9 — Water flow', () => {
  it('should simulate water flow', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(0, 0, 5);
    manager.simulateFlow();
    const rivers = manager.getRivers();
    expect(rivers.length).toBe(5);
  });
});

describe('CITY-WORLD-R119.10 — Boat navigation', () => {
  it('should allow boat navigation', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 105, 105, lake.id);
    expect(boat).not.toBeNull();
    expect(boat?.moving).toBe(true);
  });

  it('should move boats toward targets', () => {
    const manager = new WaterSystemManager();
    const lake = manager.placeLake(100, 100, 10, 5);
    const boat = manager.allowNavigation(100, 100, 110, 110, lake.id);
    manager.updateBoats();
    expect(boat?.x).toBeGreaterThan(100);
  });
});

describe('CITY-WORLD-R119.11 — Water surface', () => {
  it('should detect water on a lake', () => {
    const manager = new WaterSystemManager();
    manager.placeLake(100, 100, 10, 5);
    expect(manager.isOnWater(100, 100)).toBe(true);
    expect(manager.isOnWater(150, 150)).toBe(false);
  });

  it('should detect water on a river', () => {
    const manager = new WaterSystemManager();
    manager.generateRiver(50, 50, 5);
    expect(manager.isOnWater(50, 50)).toBe(true);
  });
});
