# GAME-WEAPONS-KILL-COUNT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-KILL-COUNT-R001 | Unit | Exercise the behaviour of: Count weapon kill. | The case passes and the game state matches the row. | `tests/game/weapons-kill-count/count.test.ts::count_weapon_kill` (planned) |
| T-1002 | GAME-WEAPONS-KILL-COUNT-R002 | Unit | Exercise the behaviour of: Store kill stats. | The case passes and the game state matches the row. | `tests/game/weapons-kill-count/count.test.ts::store_kill_stats` (planned) |
| T-1003 | GAME-WEAPONS-KILL-COUNT-R003 | Unit | Exercise the behaviour of: Display kill count. | The case passes and the game state matches the row. | `tests/game/weapons-kill-count/count.test.ts::display_kill_count` (planned) |
