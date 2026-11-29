import { describe, it, expect } from 'vitest';
import { ShadowManager, ShadowType } from '../../../src/game/environment/shadows/shadows';

describe('GAME-ENVIRONMENT-SHADOWS-R001 — Shadow casting', () => {
  it('should cast a shadow', () => {
    const manager = new ShadowManager();
    const caster = manager.castShadow(50, 50, 5);
    expect(caster).not.toBeNull();
    expect(caster.height).toBe(5);
  });

  it('should have multiple casters', () => {
    const manager = new ShadowManager();
    manager.castShadow(0, 0, 3);
    manager.castShadow(100, 100, 5);
    expect(manager.getCasters().length).toBe(2);
  });
});

describe('GAME-ENVIRONMENT-SHADOWS-R002 — Shadow softness', () => {
  it('should set shadow softness', () => {
    const manager = new ShadowManager();
    manager.setSoftness(0.5);
    expect(manager.getSettings().softness).toBe(0.5);
  });

  it('should clamp softness to 0-1', () => {
    const manager = new ShadowManager();
    manager.setSoftness(-0.5);
    expect(manager.getSettings().softness).toBe(0);
    manager.setSoftness(1.5);
    expect(manager.getSettings().softness).toBe(1);
  });
});

describe('GAME-ENVIRONMENT-SHADOWS-R003 — Shadow distance', () => {
  it('should set shadow distance', () => {
    const manager = new ShadowManager();
    manager.setMaxDistance(300);
    expect(manager.getSettings().maxDistance).toBe(300);
  });

  it('should provide render data', () => {
    const manager = new ShadowManager();
    manager.castShadow(50, 50, 5);
    const data = manager.getRenderData();
    expect(data.length).toBe(1);
  });
});
