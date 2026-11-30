// spec: PARTICLES-R003
import { describe, it, expect } from 'vitest';
import { updateParticles, updateSingleParticle, clampParticlePositions } from '../../../src/rendering/particles/update.ts';
describe('PARTICLES-R003', () => {
  it('exports updateParticles', () => {
    expect(typeof updateParticles).toBe('function');
  });
  it('exports updateSingleParticle', () => {
    expect(typeof updateSingleParticle).toBe('function');
  });
  it('exports clampParticlePositions', () => {
    expect(typeof clampParticlePositions).toBe('function');
  });
});
