// spec: SEARCH-R002
import { describe, it, expect } from 'vitest';
import { searchByCategory, searchByCategories, searchByRarity, searchByStackability } from '../../../src/items/search/type.ts';
describe('SEARCH-R002', () => {
  it('exports searchByCategory', () => {
    expect(typeof searchByCategory).toBe('function');
  });
  it('exports searchByCategories', () => {
    expect(typeof searchByCategories).toBe('function');
  });
  it('exports searchByRarity', () => {
    expect(typeof searchByRarity).toBe('function');
  });
  it('exports searchByStackability', () => {
    expect(typeof searchByStackability).toBe('function');
  });
});
