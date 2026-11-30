// spec: STACK-DISPLAY
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/items/stack-display/warn';
describe('STACK-DISPLAY', () => {
  it('exports function checkOverflow', () => {
    expect(typeof mod.checkOverflow).toBe('function');
  });
  it('function checkOverflow is exported', () => {
    expect(typeof mod.checkOverflow).toBe('function');
  });
  it('function clampStack is exported', () => {
    expect(typeof mod.clampStack).toBe('function');
  });
  it('function buildWarningDisplay is exported', () => {
    expect(typeof mod.buildWarningDisplay).toBe('function');
  });
});
