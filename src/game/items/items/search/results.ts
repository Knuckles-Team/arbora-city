// GAME-ITEMS-SEARCH-R003 — Display search results
// spec: GAME-ITEMS-SEARCH-R003

import { type InventoryItem, type ItemDefinition } from '../types.js';

export interface SearchResult {
  item: InventoryItem;
  definition: ItemDefinition;
  relevance: number;
}

export interface DisplayResults {
  total: number;
  results: SearchResult[];
  hasMore: boolean;
  pageSize: number;
  currentPage: number;
}

/**
 * Format search results for display.
 * Paginates results into chunks.
 */
export function formatResults(
  results: SearchResult[],
  pageSize: number = 10,
  page: number = 0,
): DisplayResults {
  const startIndex = page * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedResults = results.slice(startIndex, endIndex);

  return {
    total: results.length,
    results: paginatedResults,
    hasMore: endIndex < results.length,
    pageSize,
    currentPage: page,
  };
}

/**
 * Build a display string for a single search result.
 */
export function formatResultText(result: SearchResult): string {
  return `[${result.definition.rarity}] ${result.definition.name} x${result.item.quantity} (relevance: ${result.relevance}%)`;
}

/**
 * Build a display string for multiple search results.
 */
export function formatResultsText(display: DisplayResults): string {
  const header = `Found ${display.total} items (page ${display.currentPage + 1})`;
  const items = display.results.map(r => formatResultText(r));
  return `${header}\n${items.join('\n')}`;
}

/** Group results by category. */
export function groupByCategory(results: SearchResult[]): Map<string, SearchResult[]> {
  const groups = new Map<string, SearchResult[]>();
  for (const result of results) {
    const cat = result.definition.category;
    if (!groups.has(cat)) {
      groups.set(cat, []);
    }
    groups.get(cat)!.push(result);
  }
  return groups;
}
