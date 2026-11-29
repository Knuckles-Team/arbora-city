# GAME-ITEMS-SEARCH — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-SEARCH-R001` | **Search items by name.** The game searches items by name. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/search/name.ts` -> `searchByName()`. Shape: `src/game/items/items/search/name.ts` exports `SearchResult`, `SearchConfig`, `searchByName`, `searchDefinitionsByName`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-search/name.test.ts::search_items_by_name` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-SEARCH-R002` | **Search items by type.** The game searches items by item type. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/search/type.ts` -> `searchByCategory()`. Shape: `src/game/items/items/search/type.ts` exports `SearchResult`, `searchByCategory`, `searchByCategories`, `searchByRarity`, `searchByStackability`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-search/type.test.ts::search_items_by_type` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-SEARCH-R003` | **Display search results.** The game displays the search results. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/search/results.ts` -> `formatResults()`. Shape: `src/game/items/items/search/results.ts` exports `SearchResult`, `DisplayResults`, `formatResults`, `formatResultText`, `formatResultsText`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-search/results.test.ts::display_search_results` (planned, unit): the row holds when this case passes. |
