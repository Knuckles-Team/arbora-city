// spec: HEALTH-R002
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/hud/health/update';
describe('HEALTH-R002', () => {
  it('exports function updateHealthBar', () => {
    expect(typeof mod.updateHealthBar).toBe('function');
  });
  it('function updateHealthBar is exported', () => {
    expect(typeof mod.updateHealthBar).toBe('function');
  });
  it('function createHealthState is exported', () => {
    expect(typeof mod.createHealthState).toBe('function');
  });
});
