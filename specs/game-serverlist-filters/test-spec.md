# GAME-SERVERLIST-FILTERS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVERLIST-FILTERS-R001 | Unit | Exercise the behaviour of: Filter by player count. | The case passes and the game state matches the row. | `tests/game/serverlist-filters/index.test.ts::filter_by_player_count` (planned) |
| T-1002 | GAME-SERVERLIST-FILTERS-R002 | Unit | Exercise the behaviour of: Filter by game mode. | The case passes and the game state matches the row. | `tests/game/serverlist-filters/gamemode.test.ts::filter_by_game_mode` (planned) |
| T-1003 | GAME-SERVERLIST-FILTERS-R003 | Unit | Exercise the behaviour of: Search server name. | The case passes and the game state matches the row. | `tests/game/serverlist-filters/index.test.ts::search_server_name` (planned) |
| T-1004 | GAME-SERVERLIST-FILTERS-R004 | Unit | Exercise the behaviour of: Save filter preset. | The case passes and the game state matches the row. | `tests/game/serverlist-filters/index.test.ts::save_filter_preset` (planned) |
| T-1005 | GAME-SERVERLIST-FILTERS-R005 | Unit | Exercise the behaviour of: Apply filter preset. | The case passes and the game state matches the row. | `tests/game/serverlist-filters/apply.test.ts::apply_filter_preset` (planned) |
