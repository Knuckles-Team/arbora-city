# GAME-MODES-RACE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-RACE-R001 | Unit | Exercise the behaviour of: Start race mode. | The case passes and the game state matches the row. | `tests/game/modes-race/index.test.ts::start_race_mode` (planned) |
| T-1002 | GAME-MODES-RACE-R002 | Unit | Exercise the behaviour of: Define checkpoints. | The case passes and the game state matches the row. | `tests/game/modes-race/checkpoints.test.ts::define_checkpoints` (planned) |
| T-1003 | GAME-MODES-RACE-R003 | Unit | Exercise the behaviour of: Track lap times. | The case passes and the game state matches the row. | `tests/game/modes-race/lap.test.ts::track_lap_times` (planned) |
| T-1004 | GAME-MODES-RACE-R004 | Unit | Exercise the behaviour of: Complete a lap. | The case passes and the game state matches the row. | `tests/game/modes-race/lap-complete.test.ts::complete_a_lap` (planned) |
| T-1005 | GAME-MODES-RACE-R005 | Unit | Exercise the behaviour of: Show race position. | The case passes and the game state matches the row. | `tests/game/modes-race/position.test.ts::show_race_position` (planned) |
| T-1006 | GAME-MODES-RACE-R006 | Unit | Exercise the behaviour of: End race. | The case passes and the game state matches the row. | `tests/game/modes-race/end.test.ts::end_race` (planned) |
