// spec: HEALTH-R004
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/hud/health/decrease';
describe('HEALTH-R004', () => {
  it('exports function animateHealthDecrease', () => {
    expect(typeof mod.animateHealthDecrease).toBe('function');
  });
  it('function animateHealthDecrease is exported', () => {
    expect(typeof mod.animateHealthDecrease).toBe('function');
  });
  it('function tickHealthDecrease is exported', () => {
    expect(typeof mod.tickHealthDecrease).toBe('function');
  });
});
