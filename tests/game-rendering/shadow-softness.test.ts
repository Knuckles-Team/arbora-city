// spec: SHADOWS-R002
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setShadowSoftness, getShadowSoftness } from '../../src/environment/shadows/softness';
import { getShadowCastController } from '../../src/environment/shadows/cast';

describe('SHADOWS-R002 — Shadow softness setting', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should set shadow softness for an object', async () => {
    const { setShadowSoftness, getShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj1', 0.3);
    const result = setShadowSoftness('obj1', 0.7);
    expect(result).toBe(true);
    expect(getShadowSoftness('obj1')).toBe(0.7);
  });

  it('should round softness to two decimal places', async () => {
    const { setShadowSoftness, getShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj2', 0.3);
    setShadowSoftness('obj2', 0.123);
    expect(getShadowSoftness('obj2')).toBeCloseTo(0.12, 2);
  });

  it('should return false for unknown object', async () => {
    const { setShadowSoftness } = await import('../../src/environment/shadows/softness');
    expect(setShadowSoftness('unknown', 0.5)).toBe(false);
  });

  it('should return false for softness below zero', async () => {
    const { setShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj3', 0.3);
    expect(setShadowSoftness('obj3', -0.1)).toBe(false);
  });

  it('should return false for softness above one', async () => {
    const { setShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj4', 0.3);
    expect(setShadowSoftness('obj4', 1.1)).toBe(false);
  });

  it('should return default softness for unknown object', async () => {
    const { getShadowSoftness } = await import('../../src/environment/shadows/softness');
    expect(getShadowSoftness('unknown')).toBe(0.3);
  });

  it('should return softness value of zero', async () => {
    const { setShadowSoftness, getShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj5', 0.3);
    setShadowSoftness('obj5', 0);
    expect(getShadowSoftness('obj5')).toBe(0);
  });

  it('should return softness value of one', async () => {
    const { setShadowSoftness, getShadowSoftness } = await import('../../src/environment/shadows/softness');
    const { getShadowCastController } = await import('../../src/environment/shadows/cast');
    const controller = getShadowCastController();
    controller.enableCast('obj6', 0.3);
    setShadowSoftness('obj6', 1);
    expect(getShadowSoftness('obj6')).toBe(1);
  });
});
