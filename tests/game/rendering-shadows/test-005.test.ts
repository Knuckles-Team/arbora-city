// GAME-RENDERING-SHADOWS test — Shadow casting
// Test for GAME-RENDERING-SHADOWS-R005

import { describe, it, expect } from 'vitest';
import { castShadow, getShadowCasters, isShadowCaster, disableShadowCast, removeShadowCaster, countShadowCasters, setShadowCastConfig, getShadowCastConfig } from '../../../src/game/rendering/shadows/cast.js';

describe('GAME-RENDERING-SHADOWS-R005 — Shadow casting', () => {
  it('should cast a shadow from a mesh', () => {
    const caster = castShadow('mesh_1', {
      minX: -1, maxX: 1, minY: 0, maxY: 5, minZ: -1, maxZ: 1,
    }, 'shadowmap_1');
    expect(caster.id).toBe('mesh_1');
    expect(caster.castShadow).toBe(true);
  });

  it('should get shadow casters', () => {
    const casters = getShadowCasters();
    expect(casters.length).toBeGreaterThanOrEqual(1);
  });

  it('should check if something is a caster', () => {
    castShadow('check_test', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'test_map');
    expect(isShadowCaster('check_test')).toBe(true);
  });

  it('should disable shadow casting', () => {
    castShadow('disable_test', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'test_map');
    disableShadowCast('disable_test');
    expect(isShadowCaster('disable_test')).toBe(false);
  });

  it('should remove a shadow caster', () => {
    castShadow('remove_test', {
      minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1,
    }, 'test_map');
    const removed = removeShadowCaster('remove_test');
    expect(removed).toBe(true);
  });

  it('should count casters', () => {
    const count = countShadowCasters();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  it('should get cast config', () => {
    const config = getShadowCastConfig();
    expect(config.enabled).toBeDefined();
    expect(config.maxCasters).toBeDefined();
  });

  it('should set cast config', () => {
    setShadowCastConfig({ maxCasters: 512 });
    const config = getShadowCastConfig();
    expect(config.maxCasters).toBe(512);
  });
});
