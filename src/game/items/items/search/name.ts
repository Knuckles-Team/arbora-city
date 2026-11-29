// GAME-ITEMS-SEARCH-R001 — Search items by name
// spec: GAME-ITEMS-SEARCH-R001

import { type InventoryItem, type ItemDefinition } from '../types.js';

export interface SearchResult {
  item: InventoryItem;
  definition: ItemDefinition;
  relevance: number;
}

export interface SearchConfig {
  caseSensitive?: boolean;
  matchSubstring?: boolean;
}

const DEFAULT_CONFIG: SearchConfig = {
  caseSensitive: false,
  matchSubstring: true,
};

/**
 * Search items in inventory by name (from definitions).
 * Returns matching inventory items with relevance scores.
 */
export function searchByName(
  inventory: Map<string, InventoryItem>,
  definitions: Map<string, ItemDefinition>,
  query: string,
  config: SearchConfig = DEFAULT_CONFIG,
): SearchResult[] {
  const normalizedQuery = config.caseSensitive ? query : query.toLowerCase();
  const results: SearchResult[] = [];

  for (const item of inventory.values()) {
    const definition = definitions.get(item.definitionId);
    if (!definition) continue;

    const name = config.caseSensitive ? definition.name : definition.name.toLowerCase();
    let relevance = 0;

    if (config.matchSubstring) {
      if (name.includes(normalizedQuery)) {
        // Exact prefix match gets highest relevance
        if (name.startsWith(normalizedQuery)) {
          relevance = 100;
        } else {
          relevance = 50;
        }
      }
    } else {
      if (name === normalizedQuery) {
        relevance = 100;
      }
    }

    if (relevance > 0) {
      results.push({ item, definition, relevance });
    }
  }

  // Sort by relevance descending
  results.sort((a, b) => b.relevance - a.relevance);
  return results;
}

/** Search item definitions by name only (without inventory). */
export function searchDefinitionsByName(
  definitions: Map<string, ItemDefinition>,
  query: string,
  config: SearchConfig = DEFAULT_CONFIG,
): ItemDefinition[] {
  const normalizedQuery = config.caseSensitive ? query : query.toLowerCase();
  const results: ItemDefinition[] = [];

  for (const def of definitions.values()) {
    const name = config.caseSensitive ? def.name : def.name.toLowerCase();
    if (config.matchSubstring ? name.includes(normalizedQuery) : name === normalizedQuery) {
      results.push(def);
    }
  }

  return results;
}
