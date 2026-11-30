// spec: SEARCH-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/items/search/name';
describe('SEARCH-R001', () => {
  it('exports function searchByName', () => {
    expect(typeof mod.searchByName).toBe('function');
  });
  it('function searchByName is exported', () => {
    expect(typeof mod.searchByName).toBe('function');
  });
  it('function searchDefinitionsByName is exported', () => {
    expect(typeof mod.searchDefinitionsByName).toBe('function');
  });
});
