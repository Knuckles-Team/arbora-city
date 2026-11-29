// GAME-ITEMS-SEARCH-R002 — Search items by type/category
// spec: GAME-ITEMS-SEARCH-R002

import { type InventoryItem, type ItemDefinition, type ItemCategory } from '../types.js';

export interface SearchResult {
  item: InventoryItem;
  definition: ItemDefinition;
  relevance: number;
}

/**
 * Search items in inventory by category/type.
 */
export function searchByCategory(
  inventory: Map<string, InventoryItem>,
  definitions: Map<string, ItemDefinition>,
  category: ItemCategory,
): SearchResult[] {
  const results: SearchResult[] = [];

  for (const item of inventory.values()) {
    const definition = definitions.get(item.definitionId);
    if (definition && definition.category === category) {
      results.push({ item, definition, relevance: 100 });
    }
  }

  return results;
}

/**
 * Search items by multiple categories.
 */
export function searchByCategories(
  inventory: Map<string, InventoryItem>,
  definitions: Map<string, ItemDefinition>,
  categories: ItemCategory[],
): SearchResult[] {
  const categorySet = new Set(categories);
  const results: SearchResult[] = [];

  for (const item of inventory.values()) {
    const definition = definitions.get(item.definitionId);
    if (definition && categorySet.has(definition.category)) {
      results.push({ item, definition, relevance: 100 });
    }
  }

  return results;
}

/**
 * Search by rarity.
 */
export function searchByRarity(
  definitions: Map<string, ItemDefinition>,
  rarity: string,
): ItemDefinition[] {
  const results: ItemDefinition[] = [];
  for (const def of definitions.values()) {
    if (def.rarity === rarity) {
      results.push(def);
    }
  }
  return results;
}

/**
 * Search by stackability.
 */
export function searchByStackability(
  inventory: Map<string, InventoryItem>,
  definitions: Map<string, ItemDefinition>,
  stackable: boolean,
): SearchResult[] {
  const results: SearchResult[] = [];
  for (const item of inventory.values()) {
    const definition = definitions.get(item.definitionId);
    if (definition && definition.stackable === stackable) {
      results.push({ item, definition, relevance: 100 });
    }
  }
  return results;
}
