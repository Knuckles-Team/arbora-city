// spec: PARTICLES-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/rendering/particles/define';
describe('PARTICLES-R001', () => {
  it('exports function defineParticleType', () => {
    expect(typeof mod.defineParticleType).toBe('function');
  });
  it('function defineParticleType is exported', () => {
    expect(typeof mod.defineParticleType).toBe('function');
  });
  it('function getParticleTypeDef is exported', () => {
    expect(typeof mod.getParticleTypeDef).toBe('function');
  });
  it('function getAllParticleTypeDefs is exported', () => {
    expect(typeof mod.getAllParticleTypeDefs).toBe('function');
  });
  it('function removeParticleTypeDef is exported', () => {
    expect(typeof mod.removeParticleTypeDef).toBe('function');
  });
  it('function countParticleTypeDefs is exported', () => {
    expect(typeof mod.countParticleTypeDefs).toBe('function');
  });
});
