// GAME-RENDERING-PARTICLES test — Define particle type
// Test for GAME-RENDERING-PARTICLES-R001

import { describe, it, expect } from 'vitest';
import { defineParticleType, getParticleTypeDef, getAllParticleTypeDefs, removeParticleTypeDef, countParticleTypeDefs } from '../../../src/game/rendering/particles/define.js';

describe('GAME-RENDERING-PARTICLES-R001 — Particle definition', () => {
  it('should define a new particle type', () => {
    const type = defineParticleType({
      id: 'fire_puff',
      color: { r: 255, g: 100, b: 0, a: 255 },
      lifetime: 1.5,
      baseSize: 0.2,
      behavior: 0, // FloatUp
    });
    expect(type.id).toBe('fire_puff');
    expect(type.lifetime).toBe(1.5);
  });

  it('should use default values', () => {
    const type = defineParticleType({ id: 'default_type' });
    expect(type.lifetime).toBe(2.0);
    expect(type.baseSize).toBe(0.1);
    expect(type.spawnCount).toBe(1);
  });

  it('should retrieve a particle type by ID', () => {
    defineParticleType({ id: 'retrieve_me', color: { r: 255, g: 255, b: 255, a: 255 } });
    const type = getParticleTypeDef('retrieve_me');
    expect(type).toBeDefined();
  });

  it('should return undefined for unknown type', () => {
    const type = getParticleTypeDef('nonexistent');
    expect(type).toBeUndefined();
  });

  it('should get all particle types', () => {
    defineParticleType({ id: 'list_test_1' });
    defineParticleType({ id: 'list_test_2' });
    const types = getAllParticleTypeDefs();
    expect(types.length).toBeGreaterThanOrEqual(2);
  });

  it('should remove a particle type', () => {
    const id = 'remove_me';
    defineParticleType({ id });
    const removed = removeParticleTypeDef(id);
    expect(removed).toBe(true);
    expect(getParticleTypeDef(id)).toBeUndefined();
  });

  it('should count defined types', () => {
    const count = countParticleTypeDefs();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});
