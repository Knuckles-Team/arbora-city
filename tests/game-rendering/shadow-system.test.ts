// spec: SHADOWS-R003
import { describe, it, expect } from 'vitest';
import {
  ShadowType,
  ShadowCaster,
  ShadowSettings,
  ShadowManager,
} from '../../src/environment/shadows/shadows';

describe('SHADOWS-R003 — Shadow system', () => {
  it('should cast a shadow from an object', () => {
    const manager = new ShadowManager();
    const caster = manager.castShadow(1, 2, 3);
    expect(caster.id).toBeDefined();
    expect(caster.x).toBe(1);
    expect(caster.y).toBe(2);
    expect(caster.height).toBe(3);
    expect(caster.casting).toBe(true);
  });

  it('should auto-increment caster IDs', () => {
    const manager = new ShadowManager();
    const c1 = manager.castShadow(0, 0, 1);
    const c2 = manager.castShadow(0, 0, 1);
    expect(c2.id).toBe(c1.id + 1);
  });

  it('should set shadow softness', () => {
    const manager = new ShadowManager();
    manager.setSoftness(0.8);
    expect(manager.getSettings().softness).toBe(0.8);
  });

  it('should clamp softness to [0, 1]', () => {
    const manager = new ShadowManager();
    manager.setSoftness(-0.5);
    expect(manager.getSettings().softness).toBe(0);
    manager.setSoftness(1.5);
    expect(manager.getSettings().softness).toBe(1);
  });

  it('should set max render distance', () => {
    const manager = new ShadowManager();
    manager.setMaxDistance(500);
    expect(manager.getSettings().maxDistance).toBe(500);
  });

  it('should enable/disable all shadows', () => {
    const manager = new ShadowManager();
    manager.castShadow(0, 0, 1);
    manager.setEnabled(false);
    expect(manager.getRenderData()).toHaveLength(0);
    manager.setEnabled(true);
    expect(manager.getRenderData()).toHaveLength(1);
  });

  it('should return empty render data when disabled', () => {
    const manager = new ShadowManager();
    manager.castShadow(1, 2, 3);
    manager.setEnabled(false);
    expect(manager.getRenderData()).toEqual([]);
  });

  it('should return render data with correct structure', () => {
    const manager = new ShadowManager();
    manager.castShadow(5, 10, 2);
    manager.setSoftness(0.6);
    const data = manager.getRenderData();
    expect(data).toHaveLength(1);
    expect(data[0].id).toBe(0);
    expect(data[0].x).toBe(5);
    expect(data[0].y).toBe(10);
    expect(data[0].height).toBe(2);
    expect(data[0].softness).toBe(0.6);
  });

  it('should exclude non-casting objects from render data', () => {
    const manager = new ShadowManager();
    const caster = manager.castShadow(0, 0, 1);
    caster.casting = false;
    expect(manager.getRenderData()).toHaveLength(0);
  });

  it('should return default settings', () => {
    const manager = new ShadowManager();
    const settings = manager.getSettings();
    expect(settings.softness).toBe(0.3);
    expect(settings.maxDistance).toBe(200);
    expect(settings.type).toBe(ShadowType.PCF);
    expect(settings.enabled).toBe(true);
  });

  it('should get all casters', () => {
    const manager = new ShadowManager();
    manager.castShadow(1, 2, 3);
    manager.castShadow(4, 5, 6);
    expect(manager.getCasters()).toHaveLength(2);
  });

  it('should remove a caster', () => {
    const manager = new ShadowManager();
    const c1 = manager.castShadow(0, 0, 1);
    const c2 = manager.castShadow(1, 1, 1);
    expect(manager.removeCaster(c1.id)).toBe(true);
    expect(manager.getCasters()).toHaveLength(1);
  });

  it('should return false when removing non-existent caster', () => {
    const manager = new ShadowManager();
    expect(manager.removeCaster(999)).toBe(false);
  });

  it('should remove caster and update count', () => {
    const manager = new ShadowManager();
    manager.castShadow(0, 0, 1);
    expect(manager.getCasters()).toHaveLength(1);
    manager.removeCaster(0);
    expect(manager.getCasters()).toHaveLength(0);
  });

  it('should have ShadowType enum values', () => {
    expect(ShadowType.Hard).toBe('hard');
    expect(ShadowType.Soft).toBe('soft');
    expect(ShadowType.PCF).toBe('pcf');
  });

  it('should support multiple casters with different heights', () => {
    const manager = new ShadowManager();
    manager.castShadow(0, 0, 1);
    manager.castShadow(0, 0, 2);
    manager.castShadow(0, 0, 3);
    const data = manager.getRenderData();
    expect(data).toHaveLength(3);
    expect(data[0].height).toBe(1);
    expect(data[1].height).toBe(2);
    expect(data[2].height).toBe(3);
  });
});
