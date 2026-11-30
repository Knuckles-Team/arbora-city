// spec: SEARCH-R003
import { describe, it, expect } from 'vitest';
import { formatResults, formatResultText, formatResultsText, groupByCategory } from '../../../src/items/search/results.ts';
describe('SEARCH-R003', () => {
  it('exports formatResults', () => {
    expect(typeof formatResults).toBe('function');
  });
  it('exports formatResultText', () => {
    expect(typeof formatResultText).toBe('function');
  });
  it('exports formatResultsText', () => {
    expect(typeof formatResultsText).toBe('function');
  });
  it('exports groupByCategory', () => {
    expect(typeof groupByCategory).toBe('function');
  });
});
