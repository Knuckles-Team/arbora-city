// spec: KEYS-R003
import { describe, it, expect } from 'vitest';
import { useKey } from '../../../src/items/keys/use.ts';
describe('KEYS-R003', () => {
  it('exports useKey', () => {
    expect(typeof useKey).toBe('function');
  });
});
