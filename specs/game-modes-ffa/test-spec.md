# GAME-MODES-FFA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-FFA-R001 | Unit | Exercise the behaviour of: Start FFA mode. | The case passes and the game state matches the row. | `tests/game/modes-ffa/index.test.ts::start_ffa_mode` (planned) |
| T-1002 | GAME-MODES-FFA-R002 | Unit | Exercise the behaviour of: Track FFA kills. | The case passes and the game state matches the row. | `tests/game/modes-ffa/kills.test.ts::track_ffa_kills` (planned) |
| T-1003 | GAME-MODES-FFA-R003 | Unit | Exercise the behaviour of: Track FFA deaths. | The case passes and the game state matches the row. | `tests/game/modes-ffa/deaths.test.ts::track_ffa_deaths` (planned) |
| T-1004 | GAME-MODES-FFA-R004 | Unit | Exercise the behaviour of: Spawn a player. | The case passes and the game state matches the row. | `tests/game/modes-ffa/spawn.test.ts::spawn_a_player` (planned) |
| T-1005 | GAME-MODES-FFA-R005 | Unit | Exercise the behaviour of: Eliminate a player. | The case passes and the game state matches the row. | `tests/game/modes-ffa/eliminate.test.ts::eliminate_a_player` (planned) |
| T-1006 | GAME-MODES-FFA-R006 | Unit | Exercise the behaviour of: Respawn a player. | The case passes and the game state matches the row. | `tests/game/modes-ffa/respawn.test.ts::respawn_a_player` (planned) |
| T-1007 | GAME-MODES-FFA-R007 | Unit | Exercise the behaviour of: End FFA match. | The case passes and the game state matches the row. | `tests/game/modes-ffa/end.test.ts::end_ffa_match` (planned) |
| T-1008 | GAME-MODES-FFA-R008 | Unit | Exercise the behaviour of: Show FFA scoreboard. | The case passes and the game state matches the row. | `tests/game/modes-ffa/index.test.ts::show_ffa_scoreboard` (planned) |
