// spec: MAPS-R006
import { describe, it, expect } from 'vitest';
import { closeMap, closeAndClearMap, tryCloseMap } from '../../../src/items/maps/close.ts';
describe('MAPS-R006', () => {
  it('exports closeMap', () => {
    expect(typeof closeMap).toBe('function');
  });
  it('exports closeAndClearMap', () => {
    expect(typeof closeAndClearMap).toBe('function');
  });
  it('exports tryCloseMap', () => {
    expect(typeof tryCloseMap).toBe('function');
  });
});
