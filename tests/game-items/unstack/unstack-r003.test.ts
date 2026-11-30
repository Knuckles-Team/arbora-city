// spec: UNSTACK-R003
import { describe, it, expect } from 'vitest';
import { removePartialStack, removeAfterSplit } from '../../../src/items/unstack/remove.ts';
describe('UNSTACK-R003', () => {
  it('exports removePartialStack', () => {
    expect(typeof removePartialStack).toBe('function');
  });
  it('exports removeAfterSplit', () => {
    expect(typeof removeAfterSplit).toBe('function');
  });
});
