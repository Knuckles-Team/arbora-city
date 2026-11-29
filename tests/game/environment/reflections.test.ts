import { describe, it, expect } from 'vitest';
import {
  ReflectionManager,
  ReflectionType,
  ReflectionQuality,
} from '../../../src/game/environment/reflections/reflections';

describe('GAME-ENVIRONMENT-REFLECTIONS-R001 — Reflection type', () => {
  it('should set reflection type', () => {
    const manager = new ReflectionManager();
    manager.setType(ReflectionType.Cubemap);
    expect(manager.getSettings().type).toBe(ReflectionType.Cubemap);
  });

  it('should default to mixed reflections', () => {
    const manager = new ReflectionManager();
    expect(manager.getSettings().type).toBe(ReflectionType.Mixed);
  });
});

describe('GAME-ENVIRONMENT-REFLECTIONS-R002 — Reflection quality', () => {
  it('should set reflection quality', () => {
    const manager = new ReflectionManager();
    manager.setQuality(ReflectionQuality.High);
    expect(manager.getSettings().quality).toBe(ReflectionQuality.High);
    expect(manager.getSettings().resolution).toBe(512);
  });

  it('should adjust resolution by quality', () => {
    const manager = new ReflectionManager();
    manager.setQuality(ReflectionQuality.Low);
    expect(manager.getSettings().resolution).toBe(128);
    manager.setQuality(ReflectionQuality.Ultra);
    expect(manager.getSettings().resolution).toBe(1024);
  });
});

describe('GAME-ENVIRONMENT-REFLECTIONS-R003 — Cube map generation', () => {
  it('should generate a cube map', () => {
    const manager = new ReflectionManager();
    const cubemap = manager.generateCubeMap();
    expect(cubemap.faceSize).toBe(256);
    expect(cubemap.face0.length).toBe(256 * 256 * 4);
    expect(cubemap.face1.length).toBe(256 * 256 * 4);
  });

  it('should have different resolution with quality', () => {
    const manager = new ReflectionManager();
    manager.setQuality(ReflectionQuality.Low);
    const cubemap = manager.generateCubeMap();
    expect(cubemap.faceSize).toBe(128);
  });
});
