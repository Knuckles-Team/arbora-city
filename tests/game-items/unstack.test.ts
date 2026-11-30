// spec: UNSTACK-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/items/unstack/split';
describe('UNSTACK-R001', () => {
  it('exports function splitStack', () => {
    expect(typeof mod.splitStack).toBe('function');
  });
  it('function splitStack is exported', () => {
    expect(typeof mod.splitStack).toBe('function');
  });
  it('function getMaxSplit is exported', () => {
    expect(typeof mod.getMaxSplit).toBe('function');
  });
  it('function splitHalf is exported', () => {
    expect(typeof mod.splitHalf).toBe('function');
  });
});
