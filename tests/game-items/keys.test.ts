// spec: KEYS-R002
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/items/keys/pickup';
describe('KEYS-R002', () => {
  it('exports function pickupKey', () => {
    expect(typeof mod.pickupKey).toBe('function');
  });
  it('function pickupKey is exported', () => {
    expect(typeof mod.pickupKey).toBe('function');
  });
  it('function hasKey is exported', () => {
    expect(typeof mod.hasKey).toBe('function');
  });
  it('function hasAnyKey is exported', () => {
    expect(typeof mod.hasAnyKey).toBe('function');
  });
  it('function listKeys is exported', () => {
    expect(typeof mod.listKeys).toBe('function');
  });
});
