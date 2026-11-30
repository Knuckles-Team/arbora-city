// spec: PARTICLES-R008
import { describe, it, expect } from 'vitest';
import { calculateParticleSize, updateParticleSizes, setParticleSizeConfig, getParticleSizeConfig } from '../../../src/rendering/particles/size.ts';
describe('PARTICLES-R008', () => {
  it('exports calculateParticleSize', () => {
    expect(typeof calculateParticleSize).toBe('function');
  });
  it('exports updateParticleSizes', () => {
    expect(typeof updateParticleSizes).toBe('function');
  });
  it('exports setParticleSizeConfig', () => {
    expect(typeof setParticleSizeConfig).toBe('function');
  });
  it('exports getParticleSizeConfig', () => {
    expect(typeof getParticleSizeConfig).toBe('function');
  });
});
