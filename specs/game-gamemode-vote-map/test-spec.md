# GAME-GAMEMODE-VOTE-MAP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-VOTE-MAP-R001 | Unit | Exercise the behaviour of: Present map options. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-map/index.test.ts::present_map_options` (planned) |
| T-1002 | GAME-GAMEMODE-VOTE-MAP-R002 | Unit | Exercise the behaviour of: Collect vote. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-map/collect.test.ts::collect_vote` (planned) |
| T-1003 | GAME-GAMEMODE-VOTE-MAP-R003 | Unit | Exercise the behaviour of: Change map on vote. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-map/change.test.ts::change_map_on_vote` (planned) |
