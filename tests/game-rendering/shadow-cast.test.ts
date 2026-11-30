// spec: SHADOWS-R001
import { describe, it, expect, beforeEach } from 'vitest';
import { ShadowCastController, getShadowCastController } from '../../src/environment/shadows/cast';

describe('SHADOWS-R001 — Shadow cast controller', () => {
  beforeEach(() => {
    // Reset singleton between tests
    (global as unknown as Record<string, unknown>)._shadowCastController = null;
  });

  it('should return the singleton instance', () => {
    const controller1 = getShadowCastController();
    const controller2 = getShadowCastController();
    expect(controller1).toBe(controller2);
  });

  it('should enable shadow casting for an object', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1');
    expect(controller.isCasting('object1')).toBe(true);
  });

  it('should use default softness and maxDistance', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1');
    const config = controller.getShadowConfig('object1');
    expect(config).toBeDefined();
    expect(config!.softness).toBe(0.3);
    expect(config!.maxDistance).toBe(50);
  });

  it('should allow custom softness', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1', 0.7);
    const config = controller.getShadowConfig('object1');
    expect(config!.softness).toBe(0.7);
  });

  it('should allow custom maxDistance', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1', 0.5, 100);
    const config = controller.getShadowConfig('object1');
    expect(config!.maxDistance).toBe(100);
  });

  it('should disable shadow casting for an object', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1');
    controller.disableCast('object1');
    expect(controller.isCasting('object1')).toBe(false);
  });

  it('should not crash on disabling non-existent object', () => {
    const controller = getShadowCastController();
    controller.disableCast('nonexistent');
    expect(controller.isCasting('nonexistent')).toBe(false);
  });

  it('should return undefined for non-existent config', () => {
    const controller = getShadowCastController();
    expect(controller.getShadowConfig('nonexistent')).toBeUndefined();
  });

  it('should list all casting objects', () => {
    const controller = getShadowCastController();
    controller.enableCast('obj1');
    controller.enableCast('obj2', 0.5);
    controller.enableCast('obj3');
    controller.disableCast('obj2');

    const objects = controller.getCastingObjects();
    expect(objects).toContain('obj1');
    expect(objects).not.toContain('obj2');
    expect(objects).toContain('obj3');
  });

  it('should return empty list when no objects cast', () => {
    const controller = getShadowCastController();
    expect(controller.getCastingObjects()).toHaveLength(0);
  });

  it('should count active casts', () => {
    const controller = getShadowCastController();
    controller.enableCast('obj1');
    controller.enableCast('obj2', 0.5, 80);
    controller.enableCast('obj3');
    expect(controller.getCastCount()).toBe(3);
    controller.disableCast('obj2');
    expect(controller.getCastCount()).toBe(2);
  });

  it('should return zero count when no casts', () => {
    const controller = getShadowCastController();
    expect(controller.getCastCount()).toBe(0);
  });

  it('should have castsShadow flag set to true', () => {
    const controller = getShadowCastController();
    controller.enableCast('object1');
    const config = controller.getShadowConfig('object1');
    expect(config!.castsShadow).toBe(true);
  });
});
