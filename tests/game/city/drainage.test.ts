// spec: CITY-WORLD-R119.13
import { describe, it, expect } from 'vitest';
import { DrainageManager, DrainState } from '../../../src/game/city/city/drainage/drainage.js';

describe('CITY-WORLD-R119.12 — Storm drain placement', () => {
  it('should place a storm drain', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 100, 5);
    expect(drain).not.toBeNull();
    expect(drain?.state).toBe(DrainState.Open);
  });

  it('should not exceed max drains (200)', () => {
    const manager = new DrainageManager();
    for (let i = 0; i < 205; i++) {
      manager.placeDrain(i, i, 100, 5);
    }
    const drains = manager.getDrains();
    expect(drains.length).toBeLessThanOrEqual(200);
  });
});

describe('CITY-WORLD-R119.13 — Drainage simulation', () => {
  it('should drain water from full drains', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 100, 10);
    drain.waterLevel = 80;
    manager.simulateDrainage();
    expect(drain.waterLevel).toBeLessThan(80);
  });

  it('should mark drain as full when at capacity', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 10, 0);
    drain.waterLevel = 10;
    manager.simulateDrainage();
    expect(drain.state).toBe(DrainState.Full);
  });
});

describe('CITY-WORLD-R119.14 — Flooding detection', () => {
  it('should detect flooding from full drains', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 10, 1);
    drain.waterLevel = 10;
    drain.state = DrainState.Full;

    const elevation = new Float32Array(512 * 512);
    elevation[100 * 512 + 100] = 1;
    elevation[99 * 512 + 100] = 2;
    elevation[101 * 512 + 100] = 2;
    elevation[100 * 512 + 99] = 2;
    elevation[100 * 512 + 101] = 2;

    const floods = manager.detectFlooding(elevation);
    expect(floods.length).toBeGreaterThan(0);
  });
});

describe('CITY-WORLD-R119.15 — Drain blocking', () => {
  it('should block a drain', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 100, 5);
    manager.blockDrain(drain.id);
    expect(drain.state).toBe(DrainState.Blocked);
  });

  it('should not drain blocked drains', () => {
    const manager = new DrainageManager();
    const drain = manager.placeDrain(100, 100, 100, 10);
    drain.waterLevel = 50;
    drain.state = DrainState.Blocked;
    manager.simulateDrainage();
    expect(drain.waterLevel).toBe(50);
  });
});
