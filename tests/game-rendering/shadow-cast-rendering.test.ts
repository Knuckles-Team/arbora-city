// spec: SHADOWS-R005
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  castShadow,
  getShadowCasters,
  isShadowCaster,
  disableShadowCast,
  removeShadowCaster,
  getShadowCastConfig,
  setShadowCastConfig,
  countShadowCasters,
  ShadowCaster,
  ShadowCastConfig,
} from '../../src/rendering/shadows/cast.js';
import { resetShadowCastStore } from '../../src/rendering/shadows/cast.js';

describe('SHADOWS-R005 — Shadow casting from meshes', () => {
  beforeEach(() => { resetShadowCastStore(); });

  it('should cast a shadow from a mesh', () => {
    const caster = castShadow('mesh1', {
      minX: 0, maxX: 10, minY: 0, maxY: 5, minZ: 0, maxZ: 3,
    }, 'shadowMap1');

    expect(caster.id).toBe('mesh1');
    expect(caster.castShadow).toBe(true);
    expect(caster.shadowMapId).toBe('shadowMap1');
  });

  it('should register casters in the global list', () => {
    castShadow('mesh1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    castShadow('mesh2', {
      minX: 0, maxX: 2, minY: 0, maxY: 2, minZ: 0, maxZ: 2,
    }, 'map1');

    const casters = getShadowCasters();
    expect(casters).toHaveLength(2);
  });

  it('should filter casters by shadow map', () => {
    castShadow('m1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    castShadow('m2', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map2');

    expect(getShadowCasters('map1')).toHaveLength(1);
    expect(getShadowCasters('map2')).toHaveLength(1);
  });

  it('should return all casters when no filter', () => {
    castShadow('m1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    castShadow('m2', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');

    expect(getShadowCasters()).toHaveLength(2);
  });

  it('should check if a mesh is a shadow caster', () => {
    castShadow('mesh1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    expect(isShadowCaster('mesh1')).toBe(true);
    expect(isShadowCaster('unknown')).toBe(false);
  });

  it('should disable shadow casting for a mesh', () => {
    castShadow('mesh1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    disableShadowCast('mesh1');

    expect(isShadowCaster('mesh1')).toBe(false);
    expect(getShadowCasters()).toHaveLength(0);
  });

  it('should not crash on disabling non-existent mesh', () => {
    disableShadowCast('nonexistent');
  });

  it('should remove a shadow caster', () => {
    castShadow('mesh1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    expect(removeShadowCaster('mesh1')).toBe(true);
    expect(getShadowCasters()).toHaveLength(0);
  });

  it('should return false when removing non-existent caster', () => {
    expect(removeShadowCaster('nonexistent')).toBe(false);
  });

  it('should return the shadow cast config', () => {
    const config = getShadowCastConfig();
    expect(config.enabled).toBe(true);
    expect(config.maxCasters).toBe(256);
    expect(config.cullDistance).toBe(200);
  });

  it('should set global shadow cast config', () => {
    setShadowCastConfig({ maxCasters: 128, cullDistance: 150 });
    const config = getShadowCastConfig();
    expect(config.maxCasters).toBe(128);
    expect(config.cullDistance).toBe(150);
  });

  it('should not modify original config', () => {
    const config = getShadowCastConfig();
    config.maxCasters = 999;
    expect(getShadowCastConfig().maxCasters).not.toBe(999);
  });

  it('should count active shadow casters', () => {
    castShadow('m1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    castShadow('m2', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    castShadow('m3', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    disableShadowCast('m2');
    expect(countShadowCasters()).toBe(2);
  });

  it('should create casters with default config enabled', () => {
    setShadowCastConfig({ enabled: false });
    const caster = castShadow('mesh1', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'map1');
    expect(caster.castShadow).toBe(false);
  });

  it('should preserve original bounds', () => {
    const bounds = {
      minX: 1, maxX: 2, minY: 3, maxY: 4, minZ: 5, maxZ: 6,
    };
    castShadow('mesh1', bounds, 'map1');
    expect(castShadow('mesh2', {
      minX: 10, maxX: 20, minY: 30, maxY: 40, minZ: 50, maxZ: 60,
    }, 'map1')).toMatchObject({ bounds: { minX: 10, maxX: 20 } });
  });

  it('should return empty list when no casters', () => {
    expect(getShadowCasters()).toEqual([]);
  });
});
