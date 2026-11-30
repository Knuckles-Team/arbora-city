// spec: PARTICLES-R005
import { describe, it, expect } from 'vitest';
import { destroyDeadParticles, destroyParticle, destroyAllParticles, setDestructionStrategy, getDestructionStrategy } from '../../../src/rendering/particles/destroy.ts';
describe('PARTICLES-R005', () => {
  it('exports destroyDeadParticles', () => {
    expect(typeof destroyDeadParticles).toBe('function');
  });
  it('exports destroyParticle', () => {
    expect(typeof destroyParticle).toBe('function');
  });
  it('exports destroyAllParticles', () => {
    expect(typeof destroyAllParticles).toBe('function');
  });
  it('exports setDestructionStrategy', () => {
    expect(typeof setDestructionStrategy).toBe('function');
  });
  it('exports getDestructionStrategy', () => {
    expect(typeof getDestructionStrategy).toBe('function');
  });
});
