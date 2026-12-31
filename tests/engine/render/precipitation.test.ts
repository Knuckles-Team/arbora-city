// spec: CITY-RENDER-R009.5
import { describe, it, expect } from 'vitest';
import {
  PrecipitationManager,
  PrecipitationType,
} from '../../../src/engine/render/precipitation.js';

describe('CITY-PLANET-R014.4 — Rain particles', () => {
  it('should generate rain particles', () => {
    const manager = new PrecipitationManager();
    const particles = manager.generateRain(100);
    expect(particles.length).toBe(100);
    for (const p of particles) {
      expect(p.type).toBe(PrecipitationType.Rain);
    }
  });

  it('should not exceed max particles (50000)', () => {
    const manager = new PrecipitationManager();
    const particles = manager.generateRain(60000);
    expect(particles.length).toBeLessThanOrEqual(50000);
  });
});

describe('CITY-PLANET-R014.4 — Snow particles', () => {
  it('should generate snow particles', () => {
    const manager = new PrecipitationManager();
    const particles = manager.generateSnow(50);
    expect(particles.length).toBe(50);
    for (const p of particles) {
      expect(p.type).toBe(PrecipitationType.Snow);
    }
  });

  it('should have larger snow particles', () => {
    const manager = new PrecipitationManager();
    const particles = manager.generateSnow(10);
    for (const p of particles) {
      expect(p.size).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('CITY-PLANET-R014.4 — Particle physics', () => {
  it('should apply gravity to particles', () => {
    const manager = new PrecipitationManager();
    manager.generateRain(10);
    manager.applyPhysics();
    for (const p of manager.getParticles()) {
      expect(p.y).toBeGreaterThan(-10);
    }
  });

  it('should remove particles off the map', () => {
    const manager = new PrecipitationManager();
    manager.generateRain(5);
    for (const p of manager.getParticles()) {
      p.y = 600;
    }
    manager.applyPhysics();
    expect(manager.getParticles().length).toBe(0);
  });
});

describe('CITY-PLANET-R014.5 — Wet surface effect', () => {
  it('should apply wet surface effects', () => {
    const manager = new PrecipitationManager();
    manager.applyWetEffects();
    expect(manager.getWetSurfaces().length).toBeGreaterThan(0);
  });
});

describe('CITY-PLANET-R014.5 — Puddle formation', () => {
  it('should form puddles on low surfaces', () => {
    const manager = new PrecipitationManager();
    const elevation = new Float32Array(512 * 512);
    elevation[100 * 512 + 100] = 1;
    elevation[200 * 512 + 200] = 2;
    const puddles = manager.formPuddles(elevation);
    expect(puddles.length).toBeGreaterThanOrEqual(2);
  });
});

describe('CITY-PLANET-R014.4 — Particle collision', () => {
  it('should detect collisions', () => {
    const manager = new PrecipitationManager();
    manager.generateRain(5);
    for (const p of manager.getParticles()) {
      p.y = 600;
    }
    const collisions = manager.detectCollisions();
    expect(collisions).toBeGreaterThan(0);
  });
});
