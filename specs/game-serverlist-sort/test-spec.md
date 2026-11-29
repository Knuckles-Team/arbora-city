# GAME-SERVERLIST-SORT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVERLIST-SORT-R001 | Unit | Exercise the behaviour of: Sort by player count. | The case passes and the game state matches the row. | `tests/game/serverlist-sort/index.test.ts::sort_by_player_count` (planned) |
| T-1002 | GAME-SERVERLIST-SORT-R002 | Unit | Exercise the behaviour of: Sort by ping. | The case passes and the game state matches the row. | `tests/game/serverlist-sort/index.test.ts::sort_by_ping` (planned) |
| T-1003 | GAME-SERVERLIST-SORT-R003 | Unit | Exercise the behaviour of: Sort by rating. | The case passes and the game state matches the row. | `tests/game/serverlist-sort/index.test.ts::sort_by_rating` (planned) |
| T-1004 | GAME-SERVERLIST-SORT-R004 | Unit | Exercise the behaviour of: Sort by name. | The case passes and the game state matches the row. | `tests/game/serverlist-sort/index.test.ts::sort_by_name` (planned) |
| T-1005 | GAME-SERVERLIST-SORT-R005 | Unit | Exercise the behaviour of: Toggle sort direction. | The case passes and the game state matches the row. | `tests/game/serverlist-sort/direction.test.ts::toggle_sort_direction` (planned) |
