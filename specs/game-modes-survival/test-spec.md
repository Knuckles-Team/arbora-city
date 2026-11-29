# GAME-MODES-SURVIVAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-SURVIVAL-R001 | Unit | Exercise the behaviour of: Start survival mode. | The case passes and the game state matches the row. | `tests/game/modes-survival/index.test.ts::start_survival_mode` (planned) |
| T-1002 | GAME-MODES-SURVIVAL-R002 | Unit | Exercise the behaviour of: Spawn a wave. | The case passes and the game state matches the row. | `tests/game/modes-survival/wave-number.test.ts::spawn_a_wave` (planned) |
| T-1003 | GAME-MODES-SURVIVAL-R003 | Unit | Exercise the behaviour of: Increase wave difficulty. | The case passes and the game state matches the row. | `tests/game/modes-survival/difficulty.test.ts::increase_wave_difficulty` (planned) |
| T-1004 | GAME-MODES-SURVIVAL-R004 | Unit | Exercise the behaviour of: Track wave kills. | The case passes and the game state matches the row. | `tests/game/modes-survival/kills.test.ts::track_wave_kills` (planned) |
| T-1005 | GAME-MODES-SURVIVAL-R005 | Unit | Exercise the behaviour of: Complete a wave. | The case passes and the game state matches the row. | `tests/game/modes-survival/complete.test.ts::complete_a_wave` (planned) |
| T-1006 | GAME-MODES-SURVIVAL-R006 | Unit | Exercise the behaviour of: Player elimination. | The case passes and the game state matches the row. | `tests/game/modes-survival/eliminate.test.ts::player_elimination` (planned) |
| T-1007 | GAME-MODES-SURVIVAL-R007 | Unit | Exercise the behaviour of: End survival run. | The case passes and the game state matches the row. | `tests/game/modes-survival/end.test.ts::end_survival_run` (planned) |
| T-1008 | GAME-MODES-SURVIVAL-R008 | Unit | Exercise the behaviour of: Show survival stats. | The case passes and the game state matches the row. | `tests/game/modes-survival/index.test.ts::show_survival_stats` (planned) |
