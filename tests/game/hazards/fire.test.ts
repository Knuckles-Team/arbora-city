import { describe, it, expect } from 'vitest';
import {
  FireManager,
  FireState,
} from '../../../src/game/hazards/fire/fire';

describe('GAME-HAZARDS-FIRE-R001 — Fire placement', () => {
  it('should place a fire', () => {
    const manager = new FireManager();
    const fire = manager.placeFire(50, 50, 50);
    expect(fire).not.toBeNull();
    expect(fire.x).toBe(50);
    expect(fire.state).toBe(FireState.Starting);
  });

  it('should not exceed max fires (100)', () => {
    const manager = new FireManager();
    for (let i = 0; i < 110; i++) {
      manager.placeFire(i, i, 50);
    }
    expect(manager.getFires().length).toBeLessThanOrEqual(100);
  });
});

describe('GAME-HAZARDS-FIRE-R002 — Fire spread', () => {
  it('should spread fire', () => {
    const manager = new FireManager();
    const fire = manager.placeFire(50, 50, 80);
    for (let i = 0; i < 10; i++) {
      manager.tickFires();
    }
    const activeFire = manager.getFires()[0];
    if (activeFire) {
      const spread = manager.spreadFire(activeFire.id);
      expect(spread).not.toBeNull();
    }
  });
});

describe('GAME-HAZARDS-FIRE-R003 — Fire damage', () => {
  it('should damage entities near fire', () => {
    const manager = new FireManager();
    manager.placeFire(50, 50, 80);
    for (let i = 0; i < 10; i++) {
      manager.tickFires();
    }
    const fire = manager.getFires()[0];
    if (fire) {
      const damages = manager.damageEntities(fire.id);
      expect(damages.length).toBeGreaterThan(0);
    }
  });

  it('should be near a fire', () => {
    const manager = new FireManager();
    manager.placeFire(50, 50, 50);
    for (let i = 0; i < 10; i++) {
      manager.tickFires();
    }
    expect(manager.isNearFire(50, 50)).toBe(true);
    expect(manager.isNearFire(100, 100)).toBe(false);
  });
});

describe('GAME-HAZARDS-FIRE-R004 — Burn objects', () => {
  it('should burn objects', () => {
    const manager = new FireManager();
    const fire = manager.placeFire(50, 50, 50);
    manager.burnObjects(fire.id);
    expect(fire.intensity).toBeLessThan(50);
  });
});

describe('GAME-HAZARDS-FIRE-R005 — Extinguish fire', () => {
  it('should extinguish a fire', () => {
    const manager = new FireManager();
    const fire = manager.placeFire(50, 50, 50);
    manager.extinguishFire(fire.id);
    expect(fire.state).toBe(FireState.Extinguished);
    expect(fire.intensity).toBe(0);
  });
});

describe('GAME-HAZARDS-FIRE-R006 — Fire rendering', () => {
  it('should provide render data', () => {
    const manager = new FireManager();
    manager.placeFire(50, 50, 80);
    for (let i = 0; i < 10; i++) {
      manager.tickFires();
    }
    const data = manager.getRenderData();
    expect(data.length).toBeGreaterThan(0);
  });
});
