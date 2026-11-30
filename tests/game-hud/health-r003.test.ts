// spec: HEALTH-R003
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/hud/health/color';
describe('HEALTH-R003', () => {
  it('exports function changeHealthBarColor', () => {
    expect(typeof mod.changeHealthBarColor).toBe('function');
  });
  it('function changeHealthBarColor is exported', () => {
    expect(typeof mod.changeHealthBarColor).toBe('function');
  });
  it('function getColorForHealth is exported', () => {
    expect(typeof mod.getColorForHealth).toBe('function');
  });
});
