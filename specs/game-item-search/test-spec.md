# GAME-ITEMS-SEARCH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-SEARCH-R001 | Unit | Exercise the behaviour of: Search items by name. | The case passes and the game state matches the row. | `tests/game/item-search/name.test.ts::search_items_by_name` (planned) |
| T-1002 | GAME-ITEMS-SEARCH-R002 | Unit | Exercise the behaviour of: Search items by type. | The case passes and the game state matches the row. | `tests/game/item-search/type.test.ts::search_items_by_type` (planned) |
| T-1003 | GAME-ITEMS-SEARCH-R003 | Unit | Exercise the behaviour of: Display search results. | The case passes and the game state matches the row. | `tests/game/item-search/results.test.ts::display_search_results` (planned) |
