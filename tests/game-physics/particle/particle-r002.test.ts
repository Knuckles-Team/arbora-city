// spec: PARTICLE-R002
import { describe, it, expect } from 'vitest';
import { detectParticleCollision, detectParticleObjectCollision, broadPhaseCollisionCheck } from '../../../src/physics/particle/collision.ts';
describe('PARTICLE-R002', () => {
  it('exports detectParticleCollision', () => {
    expect(typeof detectParticleCollision).toBe('function');
  });
  it('exports detectParticleObjectCollision', () => {
    expect(typeof detectParticleObjectCollision).toBe('function');
  });
  it('exports broadPhaseCollisionCheck', () => {
    expect(typeof broadPhaseCollisionCheck).toBe('function');
  });
});
