// spec: KEYS-R005
import { describe, it, expect } from 'vitest';
import { checkKeyCompatibility, canOpenAny, getOpenableDoors } from '../../../src/items/keys/check.ts';
describe('KEYS-R005', () => {
  it('exports checkKeyCompatibility', () => {
    expect(typeof checkKeyCompatibility).toBe('function');
  });
  it('exports canOpenAny', () => {
    expect(typeof canOpenAny).toBe('function');
  });
  it('exports getOpenableDoors', () => {
    expect(typeof getOpenableDoors).toBe('function');
  });
});
