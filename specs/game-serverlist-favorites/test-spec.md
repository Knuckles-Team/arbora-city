# GAME-SERVERLIST-FAVORITES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVERLIST-FAVORITES-R001 | Unit | Exercise the behaviour of: Add to favorites. | The case passes and the game state matches the row. | `tests/game/serverlist-favorites/add.test.ts::add_to_favorites` (planned) |
| T-1002 | GAME-SERVERLIST-FAVORITES-R002 | Unit | Exercise the behaviour of: Remove from favorites. | The case passes and the game state matches the row. | `tests/game/serverlist-favorites/index.test.ts::remove_from_favorites` (planned) |
| T-1003 | GAME-SERVERLIST-FAVORITES-R003 | Unit | Exercise the behaviour of: Display favorites. | The case passes and the game state matches the row. | `tests/game/serverlist-favorites/display.test.ts::display_favorites` (planned) |
| T-1004 | GAME-SERVERLIST-FAVORITES-R004 | Unit | Exercise the behaviour of: Join favorite server. | The case passes and the game state matches the row. | `tests/game/serverlist-favorites/index.test.ts::join_favorite_server` (planned) |
