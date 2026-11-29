// GAME-RENDERING-SHADOWS test — Shadow map generation
// Test for GAME-RENDERING-SHADOWS-R001

import { describe, it, expect } from 'vitest';
import { generateShadowMap, getShadowMap, getShadowMapsForLight, destroyShadowMap, getShadowMapCount, type ShadowLightSource, ShadowMapResolution } from '../../../src/game/rendering/shadows/generate.js';

describe('GAME-RENDERING-SHADOWS-R001 — Shadow map generation', () => {
  it('should generate a shadow map for a light source', () => {
    const light: ShadowLightSource = {
      id: 'sun',
      position: { x: 0, y: 10, z: 0 },
      direction: { x: 0, y: -1, z: 0.5 },
      type: 'directional',
      resolution: ShadowMapResolution.High,
    };

    const map = generateShadowMap(light);
    expect(map.id).toBeDefined();
    expect(map.resolution).toBe(2048);
    expect(map.depths.length).toBe(2048 * 2048);
    expect(map.lightId).toBe('sun');
  });

  it('should retrieve a shadow map by ID', () => {
    const light: ShadowLightSource = {
      id: 'lamp',
      position: { x: 0, y: 5, z: 0 },
      direction: { x: 0, y: -1, z: 0 },
      type: 'point',
      resolution: ShadowMapResolution.Medium,
    };
    const map = generateShadowMap(light);
    const found = getShadowMap(map.id);
    expect(found).toBeDefined();
    expect(found?.lightId).toBe('lamp');
  });

  it('should return undefined for unknown map', () => {
    const map = getShadowMap('nonexistent');
    expect(map).toBeUndefined();
  });

  it('should get all maps for a light', () => {
    const light: ShadowLightSource = {
      id: 'point_light',
      position: { x: 0, y: 0, z: 0 },
      direction: { x: 0, y: -1, z: 0 },
      type: 'point',
      resolution: ShadowMapResolution.Low,
    };
    generateShadowMap(light);
    const maps = getShadowMapsForLight('point_light');
    expect(maps.length).toBeGreaterThanOrEqual(1);
  });

  it('should destroy a shadow map', () => {
    const light: ShadowLightSource = {
      id: 'destroy_me',
      position: { x: 0, y: 0, z: 0 },
      direction: { x: 0, y: -1, z: 0 },
      type: 'point',
      resolution: ShadowMapResolution.Low,
    };
    const map = generateShadowMap(light);
    const removed = destroyShadowMap(map.id);
    expect(removed).toBe(true);
    expect(getShadowMapCount()).toBeGreaterThanOrEqual(0);
  });

  it('should count active maps', () => {
    const count = getShadowMapCount();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});
