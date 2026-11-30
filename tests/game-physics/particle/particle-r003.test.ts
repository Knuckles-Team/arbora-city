// spec: PARTICLE-R003
import { describe, it, expect } from 'vitest';
import { applyForce, applyForces, calculateTerminalVelocity, clampVelocity } from '../../../src/physics/particle/forces.ts';
describe('PARTICLE-R003', () => {
  it('exports applyForce', () => {
    expect(typeof applyForce).toBe('function');
  });
  it('exports applyForces', () => {
    expect(typeof applyForces).toBe('function');
  });
  it('exports calculateTerminalVelocity', () => {
    expect(typeof calculateTerminalVelocity).toBe('function');
  });
  it('exports clampVelocity', () => {
    expect(typeof clampVelocity).toBe('function');
  });
});
