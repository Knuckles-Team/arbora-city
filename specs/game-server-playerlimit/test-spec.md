# GAME-SERVER-PLAYERLIMIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-PLAYERLIMIT-R001 | Unit | Exercise the behaviour of: Enforce player limit. | The case passes and the game state matches the row. | `tests/game/server-playerlimit/index.test.ts::enforce_player_limit` (planned) |
| T-1002 | GAME-SERVER-PLAYERLIMIT-R002 | Unit | Exercise the behaviour of: Manage player queue. | The case passes and the game state matches the row. | `tests/game/server-playerlimit/enforce.test.ts::manage_player_queue` (planned) |
| T-1003 | GAME-SERVER-PLAYERLIMIT-R003 | Unit | Exercise the behaviour of: Notify full server. | The case passes and the game state matches the row. | `tests/game/server-playerlimit/enforce.test.ts::notify_full_server` (planned) |
