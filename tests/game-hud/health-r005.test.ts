// spec: HEALTH-R005
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/hud/health/pulse';
describe('HEALTH-R005', () => {
  it('exports function pulseHealthBar', () => {
    expect(typeof mod.pulseHealthBar).toBe('function');
  });
  it('function pulseHealthBar is exported', () => {
    expect(typeof mod.pulseHealthBar).toBe('function');
  });
  it('function getPulseAlpha is exported', () => {
    expect(typeof mod.getPulseAlpha).toBe('function');
  });
});
