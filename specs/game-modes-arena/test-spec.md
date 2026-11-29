# GAME-MODES-ARENA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-ARENA-R001 | Unit | Exercise the behaviour of: Load an arena map. | The case passes and the game state matches the row. | `tests/game/modes-arena/index.test.ts::load_an_arena_map` (planned) |
| T-1002 | GAME-MODES-ARENA-R002 | Unit | Exercise the behaviour of: Spawn players. | The case passes and the game state matches the row. | `tests/game/modes-arena/spawn.test.ts::spawn_players` (planned) |
| T-1003 | GAME-MODES-ARENA-R003 | Unit | Exercise the behaviour of: Spawn weapons. | The case passes and the game state matches the row. | `tests/game/modes-arena/weapons.test.ts::spawn_weapons` (planned) |
| T-1004 | GAME-MODES-ARENA-R004 | Unit | Exercise the behaviour of: Respawn on death. | The case passes and the game state matches the row. | `tests/game/modes-arena/respawn.test.ts::respawn_on_death` (planned) |
| T-1005 | GAME-MODES-ARENA-R005 | Unit | Exercise the behaviour of: Track arena kills. | The case passes and the game state matches the row. | `tests/game/modes-arena/stats.test.ts::track_arena_kills` (planned) |
| T-1006 | GAME-MODES-ARENA-R006 | Unit | Exercise the behaviour of: End arena match. | The case passes and the game state matches the row. | `tests/game/modes-arena/end.test.ts::end_arena_match` (planned) |
