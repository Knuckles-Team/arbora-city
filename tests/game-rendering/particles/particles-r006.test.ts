// spec: PARTICLES-R006
import { describe, it, expect } from 'vitest';
import { detectParticleCollision, detectAllCollisions, broadPhaseCollisionCheck, resolveCollision } from '../../../src/rendering/particles/collision.ts';
describe('PARTICLES-R006', () => {
  it('exports detectParticleCollision', () => {
    expect(typeof detectParticleCollision).toBe('function');
  });
  it('exports detectAllCollisions', () => {
    expect(typeof detectAllCollisions).toBe('function');
  });
  it('exports broadPhaseCollisionCheck', () => {
    expect(typeof broadPhaseCollisionCheck).toBe('function');
  });
  it('exports resolveCollision', () => {
    expect(typeof resolveCollision).toBe('function');
  });
});
