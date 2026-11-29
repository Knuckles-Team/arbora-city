# GAME-JOIN-SERVERLIST — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-SERVERLIST-R001 | Unit | Exercise the behaviour of: Query the server list. | The case passes and the game state matches the row. | `tests/game/join-serverlist/query.test.ts::query_the_server_list` (planned) |
| T-1002 | GAME-JOIN-SERVERLIST-R002 | Unit | Exercise the behaviour of: Filter the server list. | The case passes and the game state matches the row. | `tests/game/join-serverlist/filter.test.ts::filter_the_server_list` (planned) |
| T-1003 | GAME-JOIN-SERVERLIST-R003 | Unit | Exercise the behaviour of: Sort the server list. | The case passes and the game state matches the row. | `tests/game/join-serverlist/sort.test.ts::sort_the_server_list` (planned) |
| T-1004 | GAME-JOIN-SERVERLIST-R004 | Unit | Exercise the behaviour of: Select and connect. | The case passes and the game state matches the row. | `tests/game/join-serverlist/connect.test.ts::select_and_connect` (planned) |
| T-1005 | GAME-JOIN-SERVERLIST-R005 | Unit | Exercise the behaviour of: Favorite a server. | The case passes and the game state matches the row. | `tests/game/join-serverlist/favorite.test.ts::favorite_a_server` (planned) |
| T-1006 | GAME-JOIN-SERVERLIST-R006 | Unit | Exercise the behaviour of: Unfavorite a server. | The case passes and the game state matches the row. | `tests/game/join-serverlist/favorite.test.ts::unfavorite_a_server` (planned) |
| T-1007 | GAME-JOIN-SERVERLIST-R007 | Unit | Exercise the behaviour of: Rate a server. | The case passes and the game state matches the row. | `tests/game/join-serverlist/rate.test.ts::rate_a_server` (planned) |
| T-1008 | GAME-JOIN-SERVERLIST-R008 | Unit | Exercise the behaviour of: Search the server list. | The case passes and the game state matches the row. | `tests/game/join-serverlist/search.test.ts::search_the_server_list` (planned) |
